import React, { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { Check } from "lucide-react";
import { SectionWatermark } from "./SectionWatermark";
import { cappedPeakScale, ventraFrameScale, ventraImageShift } from "./scrollMotion";
import { StageBackdrop, type SceneId } from "./StageBackdrop";

type JourneyStep = {
  id: string;
  num: string;
  label: string;
  shortSummary: string;
  statusTag: string;
  timestamp: string;
  callerLine: string;
  agentLine: string;
  agentHandles: string;
  businessEscalation: string;
  recordedOutcome: string[];
  scene: SceneId;
};

const JOURNEY_STEPS: JourneyStep[] = [
  {
    id: "incoming-call",
    num: "01",
    label: "Incoming call",
    shortSummary:
      "A customer dials the business phone number; Mpange identifies the tenant workspace immediately.",
    statusTag: "INCOMING SIGNAL · BUSINESS LINE",
    timestamp: "09:14:02 EAT",
    callerLine:
      "Amina Hassan dials Kili Coastal Ferries to move her Dar es Salaam–Zanzibar booking (Ref #KF-4821) from Friday 14:00 to Saturday 10:00.",
    agentLine:
      "Inbound number matched to Kili Coastal Ferries' isolated tenant workspace. Caller ID and prior contact history are pulled before the line connects.",
    agentHandles:
      "Automatic tenant identification, business line lookup, and live call registration in the workspace.",
    businessEscalation:
      "Not needed yet — the call enters the business's configured inbound flow cleanly.",
    recordedOutcome: [
      "Caller ID & business phone number logged to active call records",
      "Customer history matched in Kili Coastal Ferries' tenant workspace",
    ],
    scene: "journey-01-incoming",
  },
  {
    id: "greeting-or-ivr",
    num: "02",
    label: "Greeting or IVR",
    shortSummary:
      "The caller hears the business's customized greeting and selects a department via the IVR menu.",
    statusTag: "CUSTOM GREETING · IVR MENU",
    timestamp: "09:14:06 EAT",
    callerLine:
      "Hears Kili Coastal Ferries' customized bilingual greeting and presses 1 for Bookings & Schedule Changes.",
    agentLine:
      "IVR menu routes option 1 directly to the Bookings queue configured by Kili Coastal's organization administrator.",
    agentHandles:
      "Plays the organization's approved greeting and directs the caller to the right queue without manual transfers.",
    businessEscalation:
      "If all specialists are busy, voicemail or structured callback capture activates per queue rules.",
    recordedOutcome: [
      "Greeting played: Kili Coastal Ferries (Kiswahili / English)",
      "IVR selection recorded: Option 1 → Bookings queue",
    ],
    scene: "journey-02-ivr",
  },
  {
    id: "agent-connection",
    num: "03",
    label: "Agent connection",
    shortSummary:
      "Sequential or simultaneous routing connects a human agent with customer history already on screen.",
    statusTag: "LIVE AGENT · NEEMA M.",
    timestamp: "09:14:11 EAT",
    callerLine:
      "“Habari, I booked two seats for Friday at 2 PM under Amina Hassan, reference KF-4821. Can I switch to Saturday morning at 10 AM?”",
    agentLine:
      "“Karibu Kili Coastal Ferries, this is Neema speaking. I have your reference KF-4821 right here — let me confirm Saturday 10:00 availability.”",
    agentHandles:
      "Simultaneous or sequential routing dispatches the call to an available human operator with full caller context.",
    businessEscalation:
      "Stays with the front-line specialist while the request fits within approved booking rules.",
    recordedOutcome: [
      "Connected via WebRTC softphone to Operator Neema M.",
      "Verified customer contact & booking reference #KF-4821",
    ],
    scene: "journey-03-agent",
  },
  {
    id: "resolution-or-escalation",
    num: "04",
    label: "Resolution or escalation",
    shortSummary:
      "The agent resolves approved requests directly or escalates a structured ticket to the organization team.",
    statusTag: "RESOLVED + TICKET ESCALATION",
    timestamp: "09:16:21 EAT",
    callerLine:
      "“Thank you for moving the seats to Saturday 10 AM. Because it's a medical delay, could you also waive the same-day reschedule fee?”",
    agentLine:
      "“Your Saturday 10:00 seats are confirmed. Fee waivers need approval from Kili Coastal's duty supervisor — I'm escalating that ticket now for a follow-up call.”",
    agentHandles:
      "Completes the approved seat reschedule and updates the customer conversation thread inside the workspace.",
    businessEscalation:
      "Policy exception exceeds front-line rules, so Mpange escalates a support ticket to Kili Coastal's Operations Duty Manager.",
    recordedOutcome: [
      "Booking updated: Fri 14:00 → Sat 10:00 (2 seats confirmed)",
      "Escalation ticket assigned to Operations Duty Manager (fee waiver)",
    ],
    scene: "journey-04-escalation",
  },
  {
    id: "recorded-outcome",
    num: "05",
    label: "Recorded outcome",
    shortSummary:
      "The call record, ticket status, and follow-up activity are saved together in the workspace.",
    statusTag: "RECORDED · WORKSPACE UPDATED",
    timestamp: "09:17:04 EAT",
    callerLine:
      "Receives confirmation of her updated booking and knows exactly when the duty supervisor will follow up.",
    agentLine:
      "Call disposition, escalation ticket status, and scheduled callback appear in Kili Coastal Ferries' workspace and manager overview.",
    agentHandles:
      "Logs the completed call record, updates the linked support ticket, and queues the follow-up task with full context.",
    businessEscalation:
      "Organization managers see the open escalation, agent workload, and complete call history in one place.",
    recordedOutcome: [
      "Call record & duration saved under Kili Coastal Ferries",
      "Support ticket #ESC-119 active · Follow-up callback scheduled",
    ],
    scene: "journey-05-recorded",
  },
];

export function CallJourneySection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const bodyRef = useRef<HTMLDivElement | null>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const manualLockUntilRef = useRef(0);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    let rafId = 0;
    const applyFrameMotion = (localProgress: number) => {
      const frame = frameRef.current;
      const body = bodyRef.current;
      if (!frame) return;
      const peak = cappedPeakScale(frame.offsetWidth, window.innerWidth);
      const scale = ventraFrameScale(localProgress, peak);
      frame.style.transform = `scale(${scale.toFixed(4)})`;
      if (body) {
        body.style.transform = `translate3d(0, ${ventraImageShift(localProgress).toFixed(2)}%, 0)`;
      }
      const media = frame.querySelector<HTMLElement>(".mp-mkt-scene-media");
      if (media) {
        media.style.transform = `translate3d(0, ${ventraImageShift(localProgress).toFixed(2)}%, 0) scale(1.07)`;
      }
    };

    const updateFromScroll = () => {
      rafId = 0;
      const track = trackRef.current;
      if (!track) return;

      const rect = track.getBoundingClientRect();
      const scrollable = Math.max(1, rect.height - window.innerHeight);
      const progress = Math.min(1, Math.max(0, -rect.top / scrollable));
      const raw = progress * JOURNEY_STEPS.length;
      const nextIndex = Math.min(JOURNEY_STEPS.length - 1, Math.floor(raw));
      const local =
        nextIndex === JOURNEY_STEPS.length - 1 ? Math.min(1, raw - nextIndex) : raw - nextIndex;
      if (window.innerWidth < 1024) {
        const frame = frameRef.current;
        if (frame) {
          const frameRect = frame.getBoundingClientRect();
          const travel = Math.max(1, window.innerHeight + frameRect.height);
          const seen = Math.min(1, Math.max(0, (window.innerHeight - frameRect.top) / travel));
          applyFrameMotion(seen);
        }
        return;
      }

      applyFrameMotion(progress >= 1 ? 1 : local);

      if (Date.now() < manualLockUntilRef.current) return;
      if (scrollable <= 40) return;
      setActiveIndex((prev) => (prev === nextIndex ? prev : nextIndex));
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateFromScroll);
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    updateFromScroll();

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const selectStep = (index: number, focusTab = false) => {
    const clamped = Math.max(0, Math.min(JOURNEY_STEPS.length - 1, index));
    manualLockUntilRef.current = Date.now() + 900;
    setActiveIndex(clamped);
    if (focusTab) {
      tabRefs.current[clamped]?.focus();
    }
  };

  const handleTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (event.key === "ArrowDown" || event.key === "ArrowRight") {
      event.preventDefault();
      selectStep((index + 1) % JOURNEY_STEPS.length, true);
    } else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
      event.preventDefault();
      selectStep((index - 1 + JOURNEY_STEPS.length) % JOURNEY_STEPS.length, true);
    } else if (event.key === "Home") {
      event.preventDefault();
      selectStep(0, true);
    } else if (event.key === "End") {
      event.preventDefault();
      selectStep(JOURNEY_STEPS.length - 1, true);
    }
  };

  const current = JOURNEY_STEPS[activeIndex] ?? JOURNEY_STEPS[0]!;
  const progressPct = ((activeIndex + 1) / JOURNEY_STEPS.length) * 100;

  return (
    <section
      id="how-it-works"
      aria-labelledby="call-journey-heading"
      className="mp-mkt-journey-section mp-mkt-grain mp-mkt-watermark-host"
    >
      <SectionWatermark word="How it works" tone="dark" />
      <div className="mp-mkt-container">
        <div className="mp-mkt-journey-header">
          <div>
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                gap: "0.75rem",
                marginBottom: "1rem",
              }}
            >
              <span className="mp-mkt-boxed-tag" style={{ color: "#93c5fd" }}>
                Illustrated Example
              </span>
              <span className="mp-mkt-mono" style={{ color: "var(--mp-text-light-muted)" }}>
                5-step call journey · Example scenario
              </span>
            </div>
            <h2 id="call-journey-heading" className="mp-mkt-display-h2">
              From incoming call to{" "}
              <span className="mp-mkt-serif-italic" style={{ fontWeight: 400 }}>
                recorded outcome.
              </span>
            </h2>
          </div>
          <p
            style={{
              margin: 0,
              color: "var(--mp-text-light-muted)",
              maxWidth: "46ch",
              fontSize: "0.975rem",
            }}
          >
            Scroll on desktop or select any step directly to follow how a customer call moves
            through greeting or IVR, agent connection, resolution or escalation, and a recorded
            outcome.
          </p>
        </div>

        <div ref={trackRef} className="mp-mkt-journey-track">
          <div className="mp-mkt-journey-sticky">
            <div className="mp-mkt-journey-stage mp-mkt-work-stage">
              {/* Ventra #work-style showcase head: extruded numeral + Archivo title + mono eyebrow */}
              <div className="mp-mkt-work-head" key={current.id}>
                <span className="mp-mkt-work-num" aria-hidden="true">
                  {current.num}
                </span>
                <div className="mp-mkt-work-copy">
                  <h3 className="mp-mkt-work-title">{current.label}</h3>
                  <p className="mp-mkt-work-eyebrow">{current.statusTag}</p>
                  <p className="mp-mkt-work-summary">{current.shortSummary}</p>
                </div>
              </div>

              {/* Step selector: all 5 steps, keyboard accessible tabs */}
              <div
                className="mp-mkt-journey-steps mp-mkt-work-tabs"
                role="tablist"
                aria-label="Interactive call journey steps"
              >
                {JOURNEY_STEPS.map((step, index) => {
                  const isActive = index === activeIndex;
                  return (
                    <button
                      key={step.id}
                      ref={(el) => {
                        tabRefs.current[index] = el;
                      }}
                      type="button"
                      role="tab"
                      id={"journey-tab-" + step.id}
                      aria-selected={isActive}
                      aria-controls="journey-panel"
                      tabIndex={isActive ? 0 : -1}
                      onClick={() => selectStep(index)}
                      onKeyDown={(event) => handleTabKeyDown(event, index)}
                      className="mp-mkt-journey-step mp-mkt-work-tab"
                    >
                      <span className="mp-mkt-step-big-num">{step.num}</span>
                      <span className="mp-mkt-step-label">{step.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Console sits on a per-step scene, matching the #work frame stage. */}
              <div ref={frameRef} className="mp-mkt-console-scene">
                <StageBackdrop scene={current.scene} eager={activeIndex === 0}>
                  <div
                    id="journey-panel"
                    role="tabpanel"
                    aria-labelledby={`journey-tab-${current.id}`}
                    aria-live="polite"
                    className="mp-mkt-console-frame"
                  >
                    <div className="mp-mkt-console-chrome">
                      <div className="mp-mkt-console-dots" aria-hidden="true">
                        <span />
                        <span />
                        <span />
                      </div>
                      <div className="mp-mkt-boxed-tag" style={{ color: "var(--mp-text-light)" }}>
                        Example · Ref #KF-4821 · Step {current.num}/05
                      </div>
                      <span className="mp-mkt-mono" style={{ color: "#93c5fd" }}>
                        {current.timestamp}
                      </span>
                    </div>

                    <div className="mp-mkt-console-progress" aria-hidden="true">
                      <div
                        className="mp-mkt-console-progress-fill"
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>

                    <div ref={bodyRef} className="mp-mkt-console-body">
                      <div>
                        <div
                          className="mp-mkt-mono"
                          style={{ color: "#93c5fd", marginBottom: "0.45rem" }}
                        >
                          {current.statusTag}
                        </div>
                        <div
                          style={{
                            borderLeft: "2px solid rgba(255,255,255,0.22)",
                            paddingLeft: "0.95rem",
                          }}
                        >
                          <div
                            className="mp-mkt-mono"
                            style={{ color: "#94a3b8", marginBottom: "0.25rem" }}
                          >
                            Customer · Amina Hassan (Example)
                          </div>
                          <p style={{ margin: 0, fontSize: "0.93rem", color: "#e2e8f0" }}>
                            {current.callerLine}
                          </p>
                        </div>
                      </div>

                      <div
                        style={{
                          borderLeft: "2px solid var(--mp-accent)",
                          paddingLeft: "0.95rem",
                          background: "rgba(37, 99, 235, 0.08)",
                          padding: "0.85rem 1rem",
                        }}
                      >
                        <div
                          className="mp-mkt-mono"
                          style={{ color: "#93c5fd", marginBottom: "0.3rem" }}
                        >
                          Mpange Workspace · {current.label}
                        </div>
                        <p style={{ margin: 0, fontSize: "0.93rem", color: "#f8fafc" }}>
                          {current.agentLine}
                        </p>
                      </div>

                      <div className="mp-mkt-console-split">
                        <div>
                          <div
                            className="mp-mkt-mono"
                            style={{ color: "#93c5fd", marginBottom: "0.35rem" }}
                          >
                            What Mpange handles
                          </div>
                          <p style={{ margin: 0, fontSize: "0.84rem", color: "#cbd5e1" }}>
                            {current.agentHandles}
                          </p>
                        </div>
                        <div>
                          <div
                            className="mp-mkt-mono"
                            style={{ color: "#f59e0b", marginBottom: "0.35rem" }}
                          >
                            When it goes back to the team
                          </div>
                          <p style={{ margin: 0, fontSize: "0.84rem", color: "#cbd5e1" }}>
                            {current.businessEscalation}
                          </p>
                        </div>
                      </div>

                      <div
                        style={{
                          borderTop: "1px solid var(--mp-line-light)",
                          paddingTop: "1rem",
                        }}
                      >
                        <div
                          className="mp-mkt-mono"
                          style={{ color: "#94a3b8", marginBottom: "0.5rem" }}
                        >
                          Recorded in Mpange Call Center
                        </div>
                        <ul
                          style={{
                            listStyle: "none",
                            margin: 0,
                            padding: 0,
                            display: "grid",
                            gap: "0.45rem",
                          }}
                        >
                          {current.recordedOutcome.map((item) => (
                            <li
                              key={item}
                              style={{
                                display: "flex",
                                alignItems: "flex-start",
                                gap: "0.5rem",
                                fontSize: "0.84rem",
                                color: "#e2e8f0",
                              }}
                            >
                              <Check
                                size={14}
                                aria-hidden="true"
                                style={{ color: "#60a5fa", marginTop: "3px", flexShrink: 0 }}
                              />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                </StageBackdrop>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
