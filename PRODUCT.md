# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Two primary audiences, weighted equally; the site has to serve both without either feeling like an afterthought.

**Industry sponsors.** Engineering, recruiting and university-relations staff at aerospace, defense and technology companies (the kind already in the club's orbit: Raytheon/RTX, Anduril, Boeing, Lockheed Martin) deciding whether UAV ND is worth funding, partnering with, or recruiting from. They arrive skeptical and short on time, often from a cold email, a career fair or a competition, and need to judge quickly whether this is a serious engineering team or a hobby club.

**Prospective members.** Notre Dame undergraduates, across engineering and other majors, deciding whether to join. They want to know what they would actually build and fly, whether they can contribute without prior experience, and how to get involved.

**Secondary: recruiters** looking for interns and full-time hires with hands-on autonomy and flight experience.

## Product Purpose

UAV ND is the University of Notre Dame's undergraduate-led research and development club for autonomous systems, aerial robotics and real-world UAV applications. The website is the club's public front door. Its stated mission includes preparing the next generation of American engineers and building American strength in autonomous flight.

Success means any of:
- A company contacts the club about sponsorship or partnership.
- A student joins, applies, or comes to a meeting.
- A recruiter comes to the club to find interns and hires.
- Any visitor leaves convinced the club designs, builds and flies real, competitive autonomous systems.

Sponsor contact and student sign-ups are equally the outcomes the site is built around; recruiter interest and credibility support both.

## Positioning

*(Inferred from repository content; confirm or correct.)* Undergraduates who design, build and fly their own autonomous aircraft and test them in national competition: fastest mission completion time at the 2026 AIMM ICC, advancement to Virtual Qualifier 2 in the 2026 Anduril AI Grand Prix, machine learning integrated into flight control, and a Raytheon-sponsored RTX autonomous vehicle competition entry. The claim is shipped hardware and competition results, not coursework.

## Operating Context

- Sponsors weigh the club against other university teams and against their own recruiting pipelines, typically on a laptop during work, sometimes on a phone after an event.
- Students find the site through campus outreach (flyer: `src/docs/uavnd_flyer_final_2.0.pdf`), word of mouth and club fairs, often on a phone.
- Competition cycles drive what is current: the 2027 RTX Autonomous Vehicle Competition, the 2027 AIMM ICC (maritime drone-vs-drone intercept) and the Anduril AI Grand Prix (autonomous drone racing, $500K prize pool).
- Home base: Fitzpatrick Hall of Engineering, room A54.

## Capabilities and Constraints

- Single-page React 19 + TypeScript site (Create React App, Tailwind, Framer Motion, lucide-react), deployed to GitHub Pages at uavnd.com via `gh-pages`.
- Sections: Hero (video background), Projects, Documentation, About (mission, vision, milestone timeline), Team, Sponsors, Outcomes, Contact, Footer. Interactive flight experiences live in `FlightExperience`, `AimmExperience` and `public/flight-concept.html`.
- Contact form sends through EmailJS; the fallback is uavnd@nd.edu.
- Static hosting only: no backend, CMS or database.
- Terminology: "UAV ND" (with the space) is the club name. Competition names: "RTX Autonomous Vehicle Competition", "AIMM ICC" (Artificial Intelligence Maritime Maneuver Indiana Collegiate Challenge), "AI Grand Prix".
- **Open:** sponsorship tiers, pricing and the list of current sponsors are not published on the site; do not invent them.

## Brand Commitments

- Name: UAV ND, University of Notre Dame. Club logo and drone mark in `public/logo.png` and `public/drone_logo.png`.
- No binding Notre Dame brand guidelines; the club sets its own visual identity.

## Evidence on Hand

- Competition results: 2026 AIMM ICC fastest mission completion time; 2026 Anduril AI Grand Prix, advanced to Virtual Qualifier 2.
- Alumni employers: Boeing, Lockheed Martin, Anduril Industries, Procter & Gamble (`src/components/Outcomes.tsx`).
- Team roster with roles and photos (`src/components/Team.tsx`).
- Real photography and video: team with airframe in Fitzpatrick Hall (`src/img/`), drone flight footage (`public/videos/DJI_0009.MP4`).
- Documents: charter, constitution, safety handbook, technical paper submission, flyer (`src/docs/`).
- Competition logos: RTX and AIMM ICC (`src/img/`).
- **Absent, do not fabricate:** sponsor testimonials, named current sponsors, sponsorship tiers or prices, member counts, flight-hour or performance metrics beyond the results above.

## Product Principles

1. **Prove it with real work.** Real aircraft, footage, competition results and alumni outcomes do the convincing; claims without evidence stay off the page.
2. **Respect the visitor's time.** Within seconds a company should see what the club builds, how it performs, and how to start a partnership; a student should see what they would work on and how to join.
3. **Two front doors, equal weight.** Sponsors and prospective members each get a clear, first-class path; neither is buried below the other, and recruiters find talent without hunting.
4. **Stay current with the competition cycle.** Results, projects and roles must be easy to update so the site never looks stale between seasons.

## Accessibility & Inclusion

No formal standard has been set. The site already has a skip-to-content link; keep keyboard access, readable contrast and reduced-motion support for the video and flight experiences as a baseline.
