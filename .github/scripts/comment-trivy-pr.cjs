const fs = require('node:fs');

module.exports = async ({ github, context, core }) => {
  const marker = '<!-- trivy-pr-scan -->';
  const runUrl = `${context.serverUrl}/${context.repo.owner}/${context.repo.repo}/actions/runs/${context.runId}`;

  let report = '';
  try {
    report = fs.readFileSync('trivy-report.md', 'utf8').trim();
  } catch {
    report =
      '## Trivy Security Scan Report\n\nThe scan did not produce a report. See the workflow logs for details.';
  }

  if (!report) {
    report =
      '## Trivy Security Scan Report\n\nThe scan returned an empty report. See the workflow logs for details.';
  }

  let body = `${marker}\n${report}\n\n---\n[View full workflow run and report artifact](${runUrl})`;
  const maxLength = 60000;

  if (body.length > maxLength) {
    body = `${body.slice(0, maxLength)}\n\n...report truncated. Download the full artifact from the workflow run.`;
  }

  const { owner, repo } = context.repo;
  const issueNumber = context.payload.pull_request.number;

  try {
    const comments = await github.paginate(github.rest.issues.listComments, {
      owner,
      repo,
      // biome-ignore lint/style/useNamingConvention: GitHub REST API parameter name
      issue_number: issueNumber,
      // biome-ignore lint/style/useNamingConvention: GitHub REST API parameter name
      per_page: 100,
    });

    const existing = comments.find(
      (comment) =>
        comment.user?.type === 'Bot' && comment.body?.includes(marker),
    );

    if (existing) {
      await github.rest.issues.updateComment({
        owner,
        repo,
        // biome-ignore lint/style/useNamingConvention: GitHub REST API parameter name
        comment_id: existing.id,
        body,
      });
      core.info(
        `Updated existing Trivy comment ${existing.id} on PR #${issueNumber}.`,
      );
    } else {
      await github.rest.issues.createComment({
        owner,
        repo,
        // biome-ignore lint/style/useNamingConvention: GitHub REST API parameter name
        issue_number: issueNumber,
        body,
      });
      core.info(`Created Trivy comment on PR #${issueNumber}.`);
    }
  } catch (error) {
    core.warning(
      `Could not publish Trivy PR comment (expected for fork PRs with a read-only token): ${error.message}`,
    );
  }
};
