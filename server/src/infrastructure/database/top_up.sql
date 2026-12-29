-- MediCare: top_up(start_day, days_ahead) seeds schedules + time_slots.
-- Order: 1 db_medicare-schema.sql  2 THIS FILE (only defines the procedure and the daily event)  3 db_medicare-seed.sql (calls top_up once the doctors exist).
-- Needs the mysql CLI (DELIMITER is a client command, not SQL): mysql -u root < db_medicare-top_up.sql
-- Rules (MVP): same hours for every ACTIVE doctor; Mon-Sat WORKING, Sun OFF;
--   blocks 08:00-11:30 and 13:00-17:00 -> 7 + 8 = 15 slots of 30 min per working day.
-- Keeps the table small: each run first deletes past slots that have no appointment (cancelled ones count as booked).
-- Idempotent: INSERT IGNORE hits uq_doctor_date / uq_schedule_start, so re-running adds only what is missing.
-- Window = start_day .. start_day + days_ahead (92 -> 93 days). days_ahead max 999.
-- To change hours: edit the two blocks below (slot length = 30 min = chk_grid = end_time rule).
USE db_medicare;
DROP PROCEDURE IF EXISTS top_up;
DROP EVENT IF EXISTS ev_top_up;
DELIMITER //
CREATE PROCEDURE top_up(IN start_day DATE, IN days_ahead INT)
BEGIN
  -- 1. Clean up: delete past slots that nobody booked (no appointment of any status points to them).
  --    They can never be booked again, and they are most of the table. Booked slots stay for history.
  --    Runs first, so a backfill call with a past start_day still inserts its history slots afterwards.
  DELETE ts FROM time_slots ts
  JOIN schedules s ON s.id = ts.schedule_id
  LEFT JOIN appointments a ON a.time_slot_id = ts.id
  WHERE s.work_date < CURRENT_DATE AND a.id IS NULL;

  -- 2. Schedules for every ACTIVE doctor in the window.
  INSERT IGNORE INTO schedules (doctor_id, work_date, status)
    SELECT d.id, start_day + INTERVAL n.i DAY,
           IF(WEEKDAY(start_day + INTERVAL n.i DAY) <= 5, 'WORKING', 'OFF')
    FROM doctors d
    JOIN (SELECT h.i*100 + t.i*10 + o.i AS i
          FROM (SELECT 0 i UNION SELECT 1 UNION SELECT 2 UNION SELECT 3 UNION SELECT 4 UNION SELECT 5 UNION SELECT 6 UNION SELECT 7 UNION SELECT 8 UNION SELECT 9) h,
               (SELECT 0 i UNION SELECT 1 UNION SELECT 2 UNION SELECT 3 UNION SELECT 4 UNION SELECT 5 UNION SELECT 6 UNION SELECT 7 UNION SELECT 8 UNION SELECT 9) t,
               (SELECT 0 i UNION SELECT 1 UNION SELECT 2 UNION SELECT 3 UNION SELECT 4 UNION SELECT 5 UNION SELECT 6 UNION SELECT 7 UNION SELECT 8 UNION SELECT 9) o) n
      ON n.i <= days_ahead
    WHERE d.status = 'ACTIVE';

  -- 3. Slots for every WORKING schedule from start_day on.
  INSERT IGNORE INTO time_slots (schedule_id, start_time)
    SELECT s.id, ADDTIME(b.block_start, SEC_TO_TIME(k.i * 1800))
    FROM schedules s
    JOIN doctors d ON d.id = s.doctor_id AND d.status = 'ACTIVE'
    JOIN (SELECT TIME('08:00:00') AS block_start, TIME('11:30:00') AS block_end
          UNION ALL SELECT TIME('13:00:00'), TIME('17:00:00')) b
    JOIN (SELECT 0 i UNION SELECT 1 UNION SELECT 2 UNION SELECT 3 UNION SELECT 4 UNION SELECT 5 UNION SELECT 6 UNION SELECT 7
          UNION SELECT 8 UNION SELECT 9 UNION SELECT 10 UNION SELECT 11 UNION SELECT 12 UNION SELECT 13 UNION SELECT 14 UNION SELECT 15) k
      ON k.i < TIME_TO_SEC(TIMEDIFF(b.block_end, b.block_start)) / 1800
    WHERE s.status = 'WORKING' AND s.work_date >= start_day;
END//

-- Daily top-up inside the DB. Needs event_scheduler=ON (MariaDB default OFF; XAMPP: add event_scheduler=ON under [mysqld] in my.ini).
-- Node also calls CALL top_up(CURDATE(), 92) at startup, so a host that forbids EVENT still works.
CREATE EVENT ev_top_up
  ON SCHEDULE EVERY 1 DAY STARTS (CURRENT_DATE + INTERVAL 1 DAY + INTERVAL 1 HOUR)
  DO CALL top_up(CURRENT_DATE, 92)//
DELIMITER ;
