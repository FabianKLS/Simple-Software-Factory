# GitHub setup checklist

Checked on December 2, 2026 for
[`FabianKLS/Simple-Software-Factory`](https://github.com/FabianKLS/Simple-Software-Factory).
See the [README](README.md) for detailed instructions and the automation prompt.
This checklist records observed settings, not a successful end-to-end deployment.

## Already in place

- [x] Private repository with `main` as the default branch and Issues enabled.
- [x] Six custom agent profiles committed on `main`.
- [x] Static website, site tests, and Pages workflow committed.
- [x] GitHub Actions enabled; the workflow's actions are allowed.
- [x] Project README and agent setup documentation pushed to GitHub.

## 1. Resolve plan and publication decisions

- [ ] Enable a GitHub plan that supports Pages and branch protections for this
  private repository. GitHub's ruleset and branch-protection APIs currently
  return HTTP 403 with "Upgrade to GitHub Pro or make this repository public."
  The account API did not expose a plan name, so the current subscription was
  not independently identified.
- [ ] Keep the repository private if using native Copilot automations; those
  automations require private or internal repositories. Do not make it public
  merely to work around the Pages or protection limitation.
- [ ] Confirm that the website can be public. A private personal repository does
  not make its Pages website private. Review everything in `site/` for exposure.
- [ ] Choose an enforceable release-approval arrangement. GitHub Pro can address
  private-repository Pages eligibility, but required environment reviewers are
  unavailable for private repositories on Free, Pro, and Team. Use an eligible
  destination/plan or approve and implement an alternative release gate.
  The current workflow does not provide that alternative.
- [ ] Confirm whether human-authorized delivery is acceptable. Current agents
  prohibit unattended merging and require explicit release authorization.
  Fully unattended delivery needs an approved policy and implementation change,
  not just an automation setting.

## 2. Configure automatic issue intake

- [ ] Confirm a compatible paid Copilot subscription and enable cloud agent for
  this repository. Subscription and cloud-agent availability were not verified.
- [ ] Open **Agents > Automations** and create an enabled **issue opened**
  automation using the prompt in the [README](README.md).
  The repository automation API returned zero automations visible to the owner.
- [ ] Leave label and assignment filters unset. Configure permitted authors
  deliberately, including read-only contributors and Copilot-authored issues
  if they should trigger intake.
- [ ] Grant the minimum tools and resource scope needed for branches, PRs,
  progress updates, and independent agent invocation. Set AI credit limits.
- [ ] Verify that planner, builder, tester, and reviewer actually run in separate
  contexts. If this host cannot invoke them, stop and supply a supported
  orchestrator or use explicit manual handoffs.
- [ ] Define how blocked requests resume and how concurrent requests are handled.
  An issue-opened trigger alone does not resume clarification comments or
  provide a durable FIFO queue.

## 3. Protect releases and enable Pages

- [ ] Once eligible, protect `main`: require PRs, independent human review, and
  the **Validate static site** check; restrict direct pushes and bypasses.
- [ ] Create/configure the **github-pages** environment and restrict deployment
  to `main`. GitHub currently reports zero environments.
- [ ] Configure the release gate chosen above and require approval/evidence for
  the exact release commit. The workflow deploys on every push to `main`; it
  does not enforce approval by reading issue comments or agent PASS reports.
- [ ] In **Settings > Pages**, choose **GitHub Actions** as the publishing source.
  The Pages API currently returns HTTP 404. The
  [initial workflow run](https://github.com/FabianKLS/Simple-Software-Factory/actions/runs/46843957132)
  failed at **Configure Pages**, reporting that Pages must be enabled and
  configured for GitHub Actions.
- [ ] Run **Deploy static site to GitHub Pages** on an authorized `main` commit.
  Resolve any failing check before retrying deployment.
- [ ] Open the URL returned by the deployment, verify the page and assets, and
  record remote acceptance-test evidence. CI deployment success alone is not
  verification of the published application.

## 4. Prove the issue-to-Pages flow

- [ ] Create the sample FAQ issue from the README and confirm automatic intake
  without a label, assignment, or mention.
- [ ] Confirm independent test and review evidence, passing PR checks, and
  candidate-specific authorization. Recheck a changed merge commit.
- [ ] Merge only when prerequisites are satisfied; confirm the Pages deployment.
- [ ] Resume the deployer in a supported session for remote smoke tests and record
  the results. Automatic resumption of this handoff is not included.
- [ ] Update the overview website's initial setup messaging after the setup is
  verified. Close the sample issue only after its published behavior passes.
