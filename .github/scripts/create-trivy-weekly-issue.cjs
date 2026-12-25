const fs = require('node:fs');

module.exports = async ({ github, context, core }) => {
  const report = fs.readFileSync('trivy-report.md', 'utf8').trim();
  const findingsMatch = report.match(/<!-- trivy-findings: (\d+) -->/);
  const findings = findingsMatch ? Number.parseInt(findingsMatch[1], 10) : 0;

  core.info(`Trivy HIGH/CRITICAL findings: ${findings}`);
  if (findings === 0) {
    core.notice('No HIGH/CRITICAL findings; no GitHub issue created.');
    return;
  }

  const { owner, repo } = context.repo;
  const runUrl = `${context.serverUrl}/${owner}/${repo}/actions/runs/${context.runId}`;
  const dateParts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Berlin',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date());
  const part = (type) => dateParts.find((entry) => entry.type === type).value;
  const scanDate = `${part('year')}-${part('month')}-${part('day')}`;
  const issueMarker = '<!-- trivy-weekly-tracking -->';

  let content = report.replace(/^<!-- trivy-findings: \d+ -->\n?/, '').trim();
  content += `\n\n---\n[View full workflow run and report artifact](${runUrl})`;

  const maxLength = 60000;
  if (content.length > maxLength) {
    content = `${content.slice(0, maxLength)}\n\n...report truncated. Download the full artifact from the workflow run.`;
  }

  const label = 'security';
  try {
    await github.rest.issues.getLabel({ owner, repo, name: label });
  } catch (error) {
    if (error.status === 404) {
      await github.rest.issues.createLabel({
        owner,
        repo,
        name: label,
        color: 'd73a4a',
        description: 'Security findings and reports',
      });
    } else {
      throw error;
    }
  }

  const openIssues = await github.paginate(github.rest.issues.listForRepo, {
    owner,
    repo,
    state: 'open',
    labels: label,
    // biome-ignore lint/style/useNamingConvention: GitHub REST API parameter name
    per_page: 100,
  });
  const trackingIssue = openIssues.find(
    (issue) => !issue.pull_request && issue.body?.includes(issueMarker),
  );

  if (trackingIssue) {
    await github.rest.issues.createComment({
      owner,
      repo,
      // biome-ignore lint/style/useNamingConvention: GitHub REST API parameter name
      issue_number: trackingIssue.number,
      body: `${issueMarker}\n## Weekly Trivy Scan — ${scanDate}\n\n${content}`,
    });
    core.info(
      `Added weekly scan report to open issue #${trackingIssue.number}.`,
    );
  } else {
    const issue = await github.rest.issues.create({
      owner,
      repo,
      title: `Security: Trivy scan ${scanDate}`,
      body: `${issueMarker}\n${content}`,
      labels: [label],
    });
    core.info(`Created security issue #${issue.data.number}.`);
  }
};
