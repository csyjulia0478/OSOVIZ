# Contributing to Osoviz

These are the collaboration rules for Team Osoli.

## 1. Development Workflow

1. Create or select a GitHub Issue.
2. Create a branch from the latest `main`.
3. Implement the assigned task.
4. Commit changes following the commit convention.
5. Push the branch and create a Pull Request.
6. Request a code review from at least one team member.
7. Address required feedback and resolve conflicts.
8. Merge the approved PR into `main`.
9. Verify the merged changes.

### Running Locally

Osoviz uses ES modules (`<script type="module">`), so the pages do not work when opened directly as files (`file://`). Open them through a local server, such as the VS Code **Live Server** extension.

## 2. Issue Convention

**Basic Rules**

- Issue titles must follow the format `[Type] Task Description`.
- Each issue should clearly describe the task and its acceptance criteria.
- Assign an appropriate team member to each issue.
- Use the provided GitHub Issue templates.

**Example**

`[Feat] Implement chart generation`

**Templates** (`.github/ISSUE_TEMPLATE/`)

| Template | Title Prefix | Use |
|---|---|---|
| `feature.yml` | `[Feat]` | New features and requirements |
| `bug.yml` | `[Fix]` | Bugs and errors |
| `documentation.yml` | `[Docs]` | Writing or updating documents |
| `refactor.yml` | `[Refactor]` | Improving code structure without changing features |
| `general.yml` | `[Chore]` | Project settings and other tasks |

## 3. Branch Convention

**Naming Rules**

- Branch names must follow the format `type/#issue-number-task-description`.
- Use lowercase English letters and hyphens for the task description.
- Create a new branch from the latest `main` branch for each task.

**Examples**

- `feat/#12-chart-generation`
- `fix/#15-palette-error`
- `docs/#18-update-readme`
- `chore/#20-project-setup`

**Branch Types**

| Type | Description |
|---|---|
| `feat` | New feature implementation |
| `fix` | Bug fixes |
| `docs` | Documentation updates |
| `refactor` | Code refactoring |
| `test` | Adding or updating tests |
| `style` | UI/CSS changes |
| `chore` | Project configuration and maintenance |

The `main` branch is used for stable, reviewed, and deployable code.

## 4. Commit Convention

**Basic Rules**

- Commit messages must follow the format `[type/#issue-number] Description`.
- Descriptions should clearly summarize the changes in one line.
- Keep each commit focused on a single logical change.

**Examples**

- `[feat/#12] Implement chart generation`
- `[fix/#15] Fix palette selection error`
- `[docs/#18] Update README`
- `[init/#20] Set up project structure`

**Commit Types**

| Type | Description |
|---|---|
| `feat` | Implement a new feature |
| `fix` | Fix a bug |
| `docs` | Update documentation |
| `refactor` | Refactor existing code |
| `test` | Add or modify tests |
| `comment` | Add or update necessary comments |
| `remove` | Remove files or code |
| `rename` | Rename files or directories |
| `init` | Initial project setup |
| `chore` | Update build settings, dependencies, formatting, or other maintenance tasks |
| `style` | Update UI or CSS |

## 5. Pull Request Convention

**Basic Rules**

- PR titles should match their corresponding Issue titles.
- Use the provided PR template (`.github/PULL_REQUEST_TEMPLATE.md`).
- Link the related Issue in the PR description.
- At least **one team member must review and approve** the PR before merging into `main`.
- Resolve merge conflicts and address required review feedback before merging.
- Verify that the implemented feature works correctly before requesting a review.

**Example**

PR Title: `[Feat] Implement chart generation`

Related Issue: `Closes #12`

## 6. Code Review Convention

Use the **Pn Rule** for code review comments.

All review comments should follow the format:

`P{n}: Review Comment`

| Priority | Description | Recommended Action |
|---|---|---|
| P1 | Must be addressed | Request changes |
| P2 | Strongly recommended | Request changes |
| P3 | Recommended to address | Comment |
| P4 | Optional improvement | Approve |
| P5 | Minor suggestion | Approve |

**Examples**

- `P1: Please fix this issue before merging.`
- `P2: Consider adding validation for empty input data.`
- `P3: It would be better to extract this logic into a separate function.`
- `P4: You could simplify this condition for readability.`
- `P5: Minor naming suggestion.`

## 7. Versioning and Releases

Osoviz uses [Semantic Versioning](https://semver.org/) (`MAJOR.MINOR.PATCH`). The first release is `v1.0.0`.

| Change | Example | Version |
|---|---|---|
| Bug fix only | Fix the PNG download on Safari | 1.0.0 → 1.0.1 (PATCH) |
| New feature that keeps old use working | Add a column picker | 1.0.1 → 1.1.0 (MINOR) |
| Breaking change | Change the required data format | 1.1.0 → 2.0.0 (MAJOR) |

**Release steps**

1. Make sure `main` works (check every page through a local server).
2. Update the version badge in `README.md`.
3. Add a section to [CHANGELOG.md](../CHANGELOG.md) with Added / Changed / Fixed / Docs.
4. Commit, then create and push an annotated tag:

   ```bash
   git checkout main
   git pull origin main
   git tag -a v1.0.0 -m "Release 1.0.0: first public version"
   git push origin v1.0.0
   ```

5. On GitHub, go to **Releases → Draft a new release**, choose the tag, and paste the CHANGELOG section as the release notes.

## 8. Deployment

The site is deployed with GitHub Pages from the `main` branch. Only reviewed and approved changes should be merged into `main`.
