for branch in dev-tao dev-vy dev-nguyen dev-khoa dev-ly dev-loc
do
    echo "Updating $branch..."

    git switch $branch
    git merge main
    git push origin $branch
done

git switch main