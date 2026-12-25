import { Button } from '@mantine/core';
import {
  IconBrandGithub,
  IconBrandGoogleFilled,
  IconChecklist,
  IconMarkdown,
  IconPlus,
  IconSparkles,
} from '@tabler/icons-react';
import { signInWithProvider } from '~/lib/clients';
import classes from './landing-screen.module.css';

const features = [
  {
    tone: 'mint',
    icon: <IconChecklist size={18} />,
    title: 'Workspaces that stay tidy',
    text: 'Group notes into simple workspaces. Filter in one click and keep everything easy to scan.',
  },
  {
    tone: 'butter',
    icon: <IconMarkdown size={18} />,
    title: 'Write your way',
    text: 'Switch between rich text and Markdown whenever you like. Your notes stay readable and yours.',
  },
  {
    tone: 'peach',
    icon: <IconSparkles size={18} />,
    title: 'Calm by default',
    text: 'A warm, low-noise interface that follows your system theme and keeps the focus on your words.',
  },
] as const;

export default function LandingScreen() {
  return (
    <div className={classes.wrapper}>
      <div className={classes.heroGrid}>
        <section className={classes.copy} aria-labelledby="landing-title">
          <p className={classes.kicker}>Notes, without the noise</p>
          <h1 id="landing-title" className={classes.title}>
            Clear your mind.
            <br />
            Keep every idea.
          </h1>
          <p className={classes.lead}>
            Noteslify is a calm, focused home for your notes. Organize by
            workspace, write in rich text or Markdown, and find what matters in
            seconds.
          </p>
          <div className={classes.actions}>
            <Button
              size="lg"
              leftSection={<IconBrandGoogleFilled size={20} />}
              onClick={() => void signInWithProvider('google')}
              className={classes.primaryCta}
            >
              Continue with Google
            </Button>
            <Button
              size="lg"
              variant="default"
              leftSection={<IconBrandGithub size={20} />}
              onClick={() => void signInWithProvider('github')}
            >
              Continue with GitHub
            </Button>
          </div>
          <p className={classes.note}>
            Sign in to start writing. Your notes are private to your account.
          </p>
        </section>

        <section
          className={classes.previewFrame}
          aria-label="Preview of a Noteslify workspace"
        >
          <div className={classes.preview} aria-hidden="true">
            <div className={classes.previewHeader}>
              <span className={classes.previewLabel}>
                <IconChecklist size={13} />
                Today
              </span>
              <span className={classes.previewDate}>3 notes</span>
            </div>
            <div className={classes.previewList}>
              <div className={classes.previewCard}>
                <span className={classes.previewIcon} data-tone="peach">
                  <IconChecklist size={16} />
                </span>
                <div>
                  <p className={classes.previewCardTitle}>Weekly planning</p>
                  <p className={classes.previewCardText}>
                    Focus areas, open loops and the one thing that matters most
                    this week.
                  </p>
                </div>
              </div>
              <div className={classes.previewCard}>
                <span className={classes.previewIcon} data-tone="butter">
                  <IconMarkdown size={16} />
                </span>
                <div>
                  <p className={classes.previewCardTitle}>Reading notes</p>
                  <p className={classes.previewCardText}>
                    Ideas worth returning to, captured in Markdown.
                  </p>
                </div>
              </div>
              <div className={classes.previewCard}>
                <span className={classes.previewIcon} data-tone="mint">
                  <IconSparkles size={16} />
                </span>
                <div>
                  <p className={classes.previewCardTitle}>Small sparks</p>
                  <p className={classes.previewCardText}>
                    Quick thoughts before they slip away.
                  </p>
                </div>
              </div>
            </div>
            <div className={classes.previewComposer}>
              <IconPlus size={16} className={classes.previewComposerIcon} />
              Add a new note...
            </div>
          </div>
        </section>
      </div>

      <section
        className={classes.features}
        aria-label="What Noteslify gives you"
      >
        {features.map((feature) => (
          <div
            key={feature.title}
            className={classes.feature}
            data-tone={feature.tone}
          >
            <span className={classes.featureIcon} aria-hidden="true">
              {feature.icon}
            </span>
            <h2 className={classes.featureTitle}>{feature.title}</h2>
            <p className={classes.featureText}>{feature.text}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
