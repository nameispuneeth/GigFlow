import React, { useContext, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../authContext/AuthProvider";
import "./LandingPage.css";

const LandingPage = () => {
  const navigate = useNavigate();
  const { isLoggedIn, authLoading } = useContext(AuthContext);
  const [scrolled, setScrolled] = useState(false);
  const [bidStep, setBidStep] = useState("init");
  const rootRef = useRef(null);
  const progRef = useRef(null);
  const gigRef = useRef(null);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 20);
      if (progRef.current) {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        progRef.current.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const els = root.querySelectorAll(".rv");
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
    );
    els.forEach((el) => io.observe(el));

    const nums = root.querySelectorAll("[data-n]");
    const co = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          const target = +e.target.dataset.n;
          let i = 0;
          const t = setInterval(() => {
            e.target.textContent = Math.min(++i, target);
            if (i >= target) clearInterval(t);
          }, 350);
          co.unobserve(e.target);
        }
      });
    });
    nums.forEach((n) => co.observe(n));

    return () => {
      io.disconnect();
      co.disconnect();
    };
  }, []);

  useEffect(() => {
    let t1, t2;
    const run = () => {
      setBidStep("init");
      t1 = setTimeout(() => setBidStep("go"), 500);
      t2 = setTimeout(() => setBidStep("hired"), 3200);
    };
    run();
    const interval = setInterval(run, 8500);
    return () => {
      clearInterval(interval);
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  const handleStackMove = (e) => {
    if (!gigRef.current) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    gigRef.current.style.transform = `rotateY(${x * 8}deg) rotateX(${-y * 8}deg)`;
  };

  const handleStackLeave = () => {
    if (gigRef.current) gigRef.current.style.transform = "";
  };

  const goPost = (e) => {
    e.preventDefault();
    navigate(!authLoading && isLoggedIn ? "/gig" : "/register");
  };

  const goLogin = (e) => {
    e.preventDefault();
    navigate(!authLoading && isLoggedIn ? "/dashboard" : "/login");
  };

  const goBrowse = (e) => {
    e.preventDefault();
    navigate("/bid");
  };

  const categories = [
    "Web design",
    "Mobile apps",
    "Copywriting",
    "Illustration",
    "Video editing",
    "Data work",
    "SEO",
    "Translation",
    "Voice-over",
    "Branding",
  ];

  return (
    <div className="gf-landing" ref={rootRef}>
      <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
        <defs>
          <linearGradient id="gb" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0" stopColor="#2a3fd6" />
            <stop offset="1" stopColor="#7f9cff" />
          </linearGradient>
          <linearGradient id="gy" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0" stopColor="#ffb300" />
            <stop offset="1" stopColor="#ffe066" />
          </linearGradient>
          <symbol id="gf-logo" viewBox="0 0 100 100">
            <path
              d="M86 20H52A32 32 0 0 0 52 84H62"
              fill="none"
              stroke="url(#gb)"
              strokeWidth="17"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M60 86L86 58M64 58H86V80"
              fill="none"
              stroke="url(#gy)"
              strokeWidth="15"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </symbol>
          <symbol id="gf-logo2" viewBox="0 0 100 100">
            <path
              d="M86 20H52A32 32 0 0 0 52 84H62"
              fill="none"
              stroke="#ffe680"
              strokeWidth="17"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M60 86L86 58M64 58H86V80"
              fill="none"
              stroke="#fff"
              strokeWidth="15"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </symbol>
        </defs>
      </svg>

      <div className="prog" ref={progRef} />

      <header id="top" className={scrolled ? "s" : ""}>
        <div className="wrap">
          <nav>
            <a className="brand gap-1" href="#top">
              <img src="/Logo-Black.png" alt="" style={{ height: "30px" }} />
              GigFlow
            </a>
            <div className="links">
              <a href="#how">How it works</a>
              <a href="#features">Features</a>
              <a href="#why">Why GigFlow</a>
              <a href="#faq">FAQs</a>
            </div>
            <div className="nav-r">
              <a href="#login" onClick={goLogin}>
                {!authLoading && isLoggedIn ? "Dashboard" : "Log in"}
              </a>
              <a className="btn" href="#post" onClick={goPost}>
                Post a gig
              </a>
            </div>
          </nav>
        </div>
      </header>

      <main>
        <section className="hero">
          <div className="blob b1" />
          <div className="blob b2" />
          <div className="blob b3" />
          <div className="wrap">
            <h1>
              <span className="ln"><span>Hire the right person,</span></span>
              <span className="ln"><span style={{ "--d": ".25s" }}>not just the cheapest.</span></span>
            </h1>
            <p className="lead rv" style={{ "--d": ".1s" }}>
              Post a gig, compare real bids side by side, and hire exactly one
              freelancer. Every other bid is closed for you.
            </p>
            <div className="cta rv" style={{ "--d": ".2s" }}>
              <a className="btn" href="#post" onClick={goPost}>Post your first gig</a>
              <a className="btn alt" href="#how">See how it works</a>
            </div>

            <div
              className="stack rv"
              style={{ "--d": ".3s" }}
              onPointerMove={handleStackMove}
              onPointerLeave={handleStackLeave}
            >
              <div className="float">One gig. One hire.</div>
              <div className="chip ca">New bid received</div>
              <div className="chip cb">Gig assigned ✓</div>
              <div ref={gigRef} className={`gig ${bidStep !== "init" ? "go" : ""}`}>
                <h3>Redesign our pricing page</h3>
                <small>Budget ₹25,000 · 3 bids received</small>
                {[
                  { av: "AK", name: "Aanya K.", note: "Case study attached", price: "₹22,000", win: true },
                  { av: "RM", name: "Rohan M.", note: "Can start Monday", price: "₹18,500", win: false },
                  { av: "SP", name: "Sana P.", note: "Figma and React", price: "₹24,000", win: false },
                ].map((b, i) => {
                  const isHired = bidStep === "hired" && b.win;
                  const isDim = bidStep === "hired" && !b.win;
                  return (
                    <div
                      key={b.av}
                      className={`bid ${isHired ? "win" : ""} ${isDim ? "dim" : ""}`}
                      style={{ "--i": i }}
                    >
                      <div className="av">{b.av}</div>
                      <div>
                        <b>{b.name}</b>
                        <span>{b.note}</span>
                      </div>
                      <em>{b.price}</em>
                      <span className={`tag ${isHired ? "hired" : isDim ? "rej" : ""}`}>
                        {isHired ? "Hired" : isDim ? "Rejected" : "Pending"}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        <div className="marq">
          <div className="track">
            {[...categories, ...categories].map((c, idx) => (
              <span key={idx}>{c}</span>
            ))}
          </div>
        </div>

        <section id="how">
          <div className="wrap">
            <div className="head rv">
              <h2>From idea to hired in three steps.</h2>
              <p>No back-and-forth threads and no spreadsheets. The whole decision lives on one page.</p>
            </div>
            <div className="steps">
              <div className="step rv">
                <svg className="ill" viewBox="0 0 220 120" fill="none">
                  <rect x="30" y="14" width="160" height="92" rx="14" fill="var(--soft)" stroke="var(--line)" />
                  <path className="dr" d="M52 40h72M52 58h104M52 76h56" stroke="#3050e0" strokeWidth="5" strokeLinecap="round" />
                  <circle cx="168" cy="92" r="16" fill="#ffd24a" />
                  <path d="M168 85v14M161 92h14" stroke="#3a2b00" strokeWidth="3" strokeLinecap="round" />
                </svg>
                <i>1</i>
                <h3>Post the gig</h3>
                <p>Add a title, a description and a budget. Your gig is live for everyone to see right away.</p>
              </div>
              <div className="step rv" style={{ "--d": ".1s" }}>
                <svg className="ill" viewBox="0 0 220 120" fill="none">
                  <g className="grow">
                    <rect x="26" y="16" width="168" height="24" rx="12" fill="var(--soft)" />
                    <rect x="26" y="48" width="168" height="24" rx="12" fill="var(--soft)" />
                    <rect x="26" y="80" width="168" height="24" rx="12" fill="var(--soft)" />
                  </g>
                  <circle cx="42" cy="28" r="7" fill="#3050e0" />
                  <circle cx="42" cy="60" r="7" fill="#7f9cff" />
                  <circle cx="42" cy="92" r="7" fill="#ffd24a" />
                  <path className="dr" d="M62 28h60M62 60h84M62 92h44" stroke="#5b6178" strokeWidth="4" strokeLinecap="round" />
                </svg>
                <i>2</i>
                <h3>Compare bids</h3>
                <p>Freelancers send a price and a short message. You see every bid and its status in one list.</p>
              </div>
              <div className="step rv" style={{ "--d": ".2s" }}>
                <svg className="ill" viewBox="0 0 220 120" fill="none">
                  <circle cx="34" cy="34" r="14" fill="var(--soft)" />
                  <circle cx="40" cy="90" r="12" fill="var(--soft)" />
                  <circle cx="186" cy="28" r="12" fill="var(--soft)" />
                  <circle cx="110" cy="60" r="36" fill="#3050e0" />
                  <circle cx="110" cy="60" r="46" stroke="#ffd24a" strokeWidth="3" strokeDasharray="4 8" />
                  <path className="dr" d="M93 60l13 13 23-26" stroke="#fff" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <i>3</i>
                <h3>Hire one</h3>
                <p>Pick a freelancer. The gig is assigned and all other bids are rejected in a single step.</p>
              </div>
            </div>
          </div>
        </section>

        <section id="features">
          <div className="wrap">
            <div className="head rv">
              <h2>Built for people who do both.</h2>
              <p>One account lets you post gigs and bid on them. Switch between hiring and working without a second login.</p>
            </div>
            <div className="bento">
              <div className="cell c1 rv">
                <svg className="viz" viewBox="0 0 400 110" fill="none">
                  <g fill="#fff">
                    <circle cx="24" cy="14" r="8" />
                    <circle cx="24" cy="40" r="8" />
                    <circle cx="24" cy="66" r="8" />
                    <circle cx="24" cy="92" r="8" />
                  </g>
                  <g stroke="#fff" strokeOpacity=".55" strokeWidth="2.5" strokeLinecap="round">
                    <path className="flow" d="M32 14C170 14 200 55 320 55" />
                    <path className="flow" d="M32 40C170 40 200 55 320 55" />
                    <path className="flow" d="M32 66C170 66 200 55 320 55" />
                    <path className="flow" d="M32 92C170 92 200 55 320 55" />
                  </g>
                  <circle cx="350" cy="55" r="28" fill="#ffd24a" />
                  <path d="M337 55l10 10 18-20" stroke="#2a2000" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <div>
                  <h3>Hiring that can’t double-book</h3>
                  <p>When you hire, the gig is assigned and every other bid is rejected together. Two people can never win the same gig, even if two clicks land at once.</p>
                </div>
              </div>
              <div className="cell c2 rv" style={{ "--d": ".1s" }}>
                <svg className="viz" viewBox="0 0 220 110" fill="none">
                  <g className="vn" fill="#2a2000" fillOpacity=".28">
                    <circle cx="30" cy="30" r="10" />
                    <circle cx="62" cy="80" r="10" />
                    <circle cx="160" cy="22" r="10" />
                    <circle cx="192" cy="72" r="10" />
                    <circle cx="100" cy="95" r="8" />
                  </g>
                  <circle className="rp" cx="110" cy="55" r="30" stroke="#2a2000" strokeOpacity=".5" strokeWidth="2" />
                  <circle cx="110" cy="55" r="26" fill="#2a2000" />
                  <path className="ck" d="M98 55l9 9 16-18" stroke="#ffd24a" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <div>
                  <h3>Hire per gig</h3>
                  <p>Clear ownership from start to finish.</p>
                </div>
              </div>
              <div className="cell c3 rv">
                <svg className="viz" viewBox="0 0 240 70" fill="none">
                  <rect x="4" y="12" width="232" height="46" rx="23" fill="#fff" stroke="#e1e5f6" />
                  <rect className="th" x="8" y="16" width="72" height="38" rx="19" fill="#3050e0" />
                  <g fontSize="12" fontWeight="600" textAnchor="middle">
                    <text className="t1" x="44" y="40">Pending</text>
                    <text className="t2" x="120" y="40">Hired</text>
                    <text className="t3" x="196" y="40">Rejected</text>
                  </g>
                </svg>
                <div>
                  <h3>Live bid status</h3>
                  <p>Pending, Hired or Rejected, always visible to the freelancer.</p>
                </div>
              </div>
              <div className="cell c4 rv" style={{ "--d": ".1s" }}>
                <svg className="viz rws" viewBox="0 0 240 100" fill="none">
                  <g className="rw">
                    <g><rect x="4" y="6" width="108" height="26" rx="9" fill="#eef1ff" /><circle cx="19" cy="19" r="5" fill="#3050e0" /><rect x="33" y="16" width="52" height="6" rx="3" fill="#c9d3ff" /></g>
                    <g><rect x="4" y="37" width="108" height="26" rx="9" fill="#eef1ff" /><circle cx="19" cy="50" r="5" fill="#ffd24a" /><rect x="33" y="47" width="38" height="6" rx="3" fill="#c9d3ff" /></g>
                    <g><rect x="4" y="68" width="108" height="26" rx="9" fill="#eef1ff" /><circle cx="19" cy="81" r="5" fill="#7f9cff" /><rect x="33" y="78" width="60" height="6" rx="3" fill="#c9d3ff" /></g>
                  </g>
                  <g className="rw r2">
                    <g><rect x="128" y="6" width="108" height="26" rx="9" fill="#fff" stroke="#e1e5f6" /><circle cx="143" cy="19" r="5" fill="#3050e0" /><rect x="157" y="16" width="52" height="6" rx="3" fill="#c9d3ff" /></g>
                    <g><rect x="128" y="37" width="108" height="26" rx="9" fill="#fff" stroke="#e1e5f6" /><circle cx="143" cy="50" r="5" fill="#ffd24a" /><rect x="157" y="47" width="38" height="6" rx="3" fill="#c9d3ff" /></g>
                    <g><rect x="128" y="68" width="108" height="26" rx="9" fill="#fff" stroke="#e1e5f6" /><circle cx="143" cy="81" r="5" fill="#7f9cff" /><rect x="157" y="78" width="60" height="6" rx="3" fill="#c9d3ff" /></g>
                  </g>
                </svg>
                <div>
                  <h3>My gigs, my bids</h3>
                  <p>Everything you posted and everything you applied for, in two tidy lists.</p>
                </div>
              </div>
              <div className="cell c5 rv" style={{ "--d": ".2s" }}>
                <svg className="viz" viewBox="0 0 120 90" style={{ height: 86, width: "auto" }} fill="none">
                  <defs>
                    <clipPath id="sh"><path d="M60 6l34 12v22c0 18-14 30-34 36C40 70 26 58 26 40V18z" /></clipPath>
                    <linearGradient id="sc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3050e0" stopOpacity="0" /><stop offset="1" stopColor="#3050e0" stopOpacity=".5" /></linearGradient>
                  </defs>
                  <circle className="rp" cx="60" cy="42" r="40" stroke="#3050e0" strokeWidth="2" />
                  <path d="M60 6l34 12v22c0 18-14 30-34 36C40 70 26 58 26 40V18z" fill="#fff" stroke="#3050e0" strokeWidth="3" />
                  <g clipPath="url(#sh)"><rect className="scan" x="20" y="0" width="80" height="30" fill="url(#sc)" /></g>
                  <path className="ck" d="M45 42l11 11 21-24" stroke="#3050e0" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <div>
                  <h3>Secure by default</h3>
                  <p>Accounts use signed tokens, and only a gig’s owner can hire on it.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="why">
          <div className="wrap">
            <div className="head rv">
              <h2>A race to the lowest price helps no one.</h2>
              <p>When the cheapest bid wins by default, quality is the first thing to go. GigFlow puts everything you need to judge a bid on one screen.</p>
            </div>
            <div className="vs">
              <div className="vc bad rv">
                <span className="tag rej">Price-only bidding</span>
                <svg className="vsvg" viewBox="0 0 360 170" fill="none">
                  <path d="M10 40H350M10 90H350M10 140H350" stroke="#e1e5f6" strokeWidth="1.5" />
                  <path className="dr" d="M30 30C90 34 130 70 190 104S300 138 335 146" stroke="#e5617b" strokeWidth="4" strokeLinecap="round" />
                  <g fill="#fff" stroke="#e5617b" strokeWidth="3">
                    <circle className="pt" cx="30" cy="30" r="7" />
                    <circle className="pt" cx="110" cy="62" r="7" />
                    <circle className="pt" cx="190" cy="104" r="7" />
                    <circle className="pt" cx="270" cy="130" r="7" />
                    <circle className="pt" cx="335" cy="146" r="7" />
                  </g>
                  <g fontSize="12" fontWeight="600" fill="#5b6178">
                    <text x="42" y="22">₹25k</text>
                    <text x="196" y="94">₹15k</text>
                    <text x="288" y="166">₹9k</text>
                  </g>
                </svg>
                <ul>
                  <li>Cheapest bid wins by default</li>
                  <li>Bids pile up with no clear status</li>
                  <li>Conversations scattered across apps</li>
                </ul>
              </div>
              <div className="vc good rv" style={{ "--d": ".12s" }}>
                <span className="tag hired">GigFlow</span>
                <svg className="vsvg" viewBox="0 0 360 170" fill="none">
                  <g><rect x="4" y="6" width="352" height="46" rx="14" fill="#fff" stroke="#e1e5f6" /><circle cx="30" cy="29" r="12" fill="#eef1ff" /><rect x="64" y="25" width="100" height="8" rx="4" fill="#eef1ff" /><rect className="fit" x="64" y="25" width="40" height="8" rx="4" fill="#7f9cff" /><text x="262" y="34" fontSize="13" fontWeight="600" fill="#0f1530">₹18,500</text></g>
                  <g><rect x="4" y="62" width="352" height="46" rx="14" fill="#fffbe6" stroke="#ffd24a" strokeWidth="2.5" /><circle cx="30" cy="85" r="12" fill="#ffd24a" /><rect x="64" y="81" width="100" height="8" rx="4" fill="#f4e7b0" /><rect className="fit" x="64" y="81" width="92" height="8" rx="4" fill="#3050e0" /><text x="190" y="90" fontSize="13" fontWeight="600" fill="#0f1530">₹22,000</text><g className="pop"><rect x="278" y="73" width="66" height="24" rx="12" fill="#ffd24a" /><text x="311" y="90" fontSize="12" fontWeight="600" fill="#3a2b00" textAnchor="middle">Hired</text></g></g>
                  <g><rect x="4" y="118" width="352" height="46" rx="14" fill="#fff" stroke="#e1e5f6" /><circle cx="30" cy="141" r="12" fill="#eef1ff" /><rect x="64" y="137" width="100" height="8" rx="4" fill="#eef1ff" /><rect className="fit" x="64" y="137" width="62" height="8" rx="4" fill="#7f9cff" /><text x="262" y="146" fontSize="13" fontWeight="600" fill="#0f1530">₹24,000</text></g>
                </svg>
                <ul>
                  <li>Price, message and status side by side</li>
                  <li>One hire closes the gig cleanly</li>
                  <li>Every freelancer knows where they stand</li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        <section>
          <div className="wrap">
            <div className="simple">
              <div className="rv">
                <h2>Simple on purpose.</h2>
                <p className="sub">No stages to configure and no roles to pick. A gig is open, has bids, or has a hire.</p>
              </div>
              <div className="rv pipe" style={{ "--d": ".1s" }}>
                <svg viewBox="0 0 420 120" fill="none">
                  <path d="M50 46H370" stroke="#e1e5f6" strokeWidth="5" strokeLinecap="round" />
                  <path className="pl" d="M50 46H370" stroke="#3050e0" strokeWidth="5" strokeLinecap="round" />
                  <circle className="nd" cx="50" cy="46" r="16" strokeWidth="4" />
                  <circle className="nd n2" cx="210" cy="46" r="16" strokeWidth="4" />
                  <circle className="nd n3" cx="370" cy="46" r="16" strokeWidth="4" />
                  <circle className="dot" cx="50" cy="46" r="6" fill="#ffd24a" />
                  <g fontSize="14" fontWeight="500" fill="#5b6178" textAnchor="middle">
                    <text x="50" y="100">Gig open</text>
                    <text x="210" y="100">Bids in</text>
                    <text x="370" y="100">One hired</text>
                  </g>
                </svg>
              </div>
            </div>
            <div className="nums">
              <div className="rv"><b className="big" data-n="3">0</b><p>bid states: pending, hired, rejected</p></div>
              <div className="rv" style={{ "--d": ".1s" }}><b className="big" data-n="1">0</b><p>account for posting and bidding</p></div>
              <div className="rv" style={{ "--d": ".2s" }}><b className="big" data-n="1">0</b><p>hire per gig, never two</p></div>
            </div>
          </div>
        </section>

        <section id="faq">
          <div className="wrap">
            <div className="head rv" style={{ marginInline: "auto", textAlign: "center" }}>
              <h2>Questions, answered.</h2>
            </div>
            <div className="faq rv">
              <details open><summary>Do I need separate accounts to post and to bid?</summary><p>No. One account works for both. Post a gig in the morning and bid on someone else’s in the afternoon.</p></details>
              <details><summary>Can I hire more than one freelancer for a gig?</summary><p>No. Each gig has exactly one hire. When you choose a bid, the gig is assigned and the remaining bids are rejected.</p></details>
              <details><summary>How do I know if my bid was accepted?</summary><p>Your bids list shows every bid as Pending, Hired or Rejected, so you never have to chase an update.</p></details>
              <details><summary>Can I bid on my own gig?</summary><p>No. You can only bid on gigs posted by other people, which keeps every bid honest.</p></details>
              <details><summary>What does it cost to use GigFlow?</summary><p>Posting a gig and placing a bid are free while we are in early access. Payments are on our roadmap.</p></details>
              <details><summary>Is my data safe?</summary><p>Passwords are hashed and sessions use signed tokens. Only the owner of a gig can view its full bid list and hire.</p></details>
            </div>
          </div>
        </section>

        <section style={{ paddingTop: 0 }}>
          <div className="wrap">
            <div className="ctab rv">
              <h2>Your next hire is one bid away.</h2>
              <div className="cta">
                <a className="btn" href="#post" onClick={goPost}>Post a gig</a>
                <a className="btn alt" href="#browse" onClick={goBrowse}>Browse gigs</a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="foot">
        <div className="wrap">
          <div className="fcols">
            <div><h4>Product</h4><a href="#how">How it works</a><a href="#features">Features</a><a href="#why">Why GigFlow</a><a href="#browse" onClick={goBrowse}>Browse gigs</a></div>
            <div><h4>Resources</h4><a href="#faq">FAQs</a><a href="#how">Guides</a><a href="#features">Changelog</a></div>
            <div><h4>Company</h4><a href="#top">About</a><a href="#faq">Contact us</a></div>
            <div><h4>Legal</h4><a href="#faq">Privacy policy</a><a href="#faq">Terms of service</a></div>
          </div>
        </div>
        <div className="scene">
          <div className="bigmark" role="img" aria-label="GigFlow">
            <img src="/Logo-White.png" alt="" />
            <span>GigFlow</span>
          </div>
          <div className="hill hl1" />
          <div className="hill hl2" />
          <div className="hill hl3" />

        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
