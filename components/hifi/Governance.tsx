import styles from "./Governance.module.css";
import { Words } from "./motion/Words";

const ROOMS = ["rules-preview", "announcements-preview", "builder-updates-preview", "introduction"];

function PreviewRooms() {
  return (
    <div className={styles.rooms}>
      <strong>Tech Startups</strong>
      <ul>
        {ROOMS.map((room) => (
          <li key={room}><span>#</span>{room}</li>
        ))}
      </ul>
    </div>
  );
}

function IntroExample() {
  return (
    <div className={styles.form}>
      <strong>Submit Your Introduction</strong>
      <dl>
        <dt>Personal LinkedIn Profile <span aria-hidden="true">*</span><span className="sr-only">required</span></dt>
        <dd>linkedin.com/in/yourprofile</dd>
        <dt>
          Tell us about yourself <span aria-hidden="true">*</span><span className="sr-only">required</span>
          <small>Example</small>
        </dt>
        <dd>
          <span>I’m building a shift planner for cafés.</span>{" "}
          <span>One café uses it every week,</span>{" "}
          <span>and I’d love feedback on the signup before I launch.</span>
        </dd>
      </dl>
    </div>
  );
}

function ApprovalMessage() {
  return (
    <div className={styles.message}>
      <strong>Direct Message</strong>
      <blockquote>
        Welcome to Tech Startups! Your intro was approved and the whole server is open to you. Glad to have you building with us.
      </blockquote>
      <svg width="44" height="44" viewBox="0 0 44 44" fill="none" aria-hidden="true">
        <path d="m13 22 6 6 12-12" stroke="currentColor" strokeWidth="3.5" />
      </svg>
    </div>
  );
}

const STEPS = [
  {
    title: "Look around",
    copy: "Open the server on Discord. You can read four rooms before you apply.",
    label: "Rooms open before you apply",
    scene: <PreviewRooms />,
  },
  {
    title: "Introduce yourself",
    copy: (
      <>In <b>#introduction</b>, choose <b>Submit Introduction</b>. You can edit during review.</>
    ),
    label: "Example introduction",
    scene: <IntroExample />,
  },
  {
    title: "Check your DMs",
    copy: <>A moderator decides on every intro. If it’s a no, you can stay and send a new intro in <b>#introduction</b>.</>,
    label: "Approval message",
    scene: <ApprovalMessage />,
  },
];

export function Governance() {
  return (
    <section id="community" className={styles.community} aria-labelledby="community-title" data-reveal="frame">
      <header id="governance">
        <h2 id="community-title" className="ts-display" data-reveal="words">
          <Words text="How to Join the Server" />
        </h2>
        <p className="ts-body" data-reveal="lift" data-reveal-delay="160">
          It’s free. All you need is a short intro and your LinkedIn profile.
        </p>
      </header>
      <ol className={styles.steps} role="list">
        {STEPS.map(({ title, copy, label, scene }, i) => (
          <li key={title}>
            <div className={styles.step} data-reveal="step">
              <h3 className="ts-card-title"><span aria-hidden="true">{i + 1}</span>{title}</h3>
              <p className="ts-body">{copy}</p>
            </div>
            <figure className={styles.scene} aria-label={label} data-reveal="frame">
              {scene}
            </figure>
          </li>
        ))}
      </ol>
    </section>
  );
}
