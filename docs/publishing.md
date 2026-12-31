# Publishing the site

The repository includes a GitHub Actions workflow that builds the Markdown and SVG site and deploys it to GitHub Pages.

## Create the public repository

If starting from the source archive, extract it and initialize Git first. Run the following from the extracted directory if it has no Git history.

```bash
git init -b main
git add .
git commit -m 'Add white maize hand-tool concepts'
```

From the repository root, run:

```bash
gh auth login
gh repo create sguzman/maize-handtools --public --source=. --remote=origin --push
gh api --method POST repos/sguzman/maize-handtools/pages -f build_type=workflow
gh workflow run pages.yml --repo sguzman/maize-handtools
gh run list --repo sguzman/maize-handtools --workflow pages.yml
```

If Pages already exists, inspect its settings before changing them. If the workflow has not appeared yet, wait for the push to finish and retry the workflow command. The first push can start a run before Pages is enabled. The manual run can be used after enabling it.

## Verify

```bash
gh api repos/sguzman/maize-handtools/pages --jq '.html_url'
gh run list --repo sguzman/maize-handtools --workflow pages.yml
```

Check the successful run and visit the returned URL. The workflow requires permission to deploy Pages and may be subject to repository or organization policies.
