# Frontend design workflow

Apply to all frontend changes. Preserve simulator correctness and existing user workflows.

## References
- https://github.com/emilkowalski/skills — design engineering and motion.
- https://github.com/pbakaus/impeccable — critique, audit, polish and typography.
- https://github.com/Leonxlnx/taste-skill — art direction and browser finish gate.
- https://getdesign.md/ , https://interfaces.dev/ , https://reactbits.dev/ — design systems and components.
- Lusion, Active Theory and Immersive Garden — study relevant real 3D experiences, not copy their assets.

## Required process
1. Inspect existing desktop and mobile rendering before redesign. Identify audience, tasks, content hierarchy and reference techniques.
2. Establish a cohesive visual system with intentional typography, spacing, contrast and restrained accents. Avoid generic card grids and decorative effects without purpose. Keep research controls dense and readable.
3. Implement responsive accessible components, meaningful states, keyboard focus and real data. Never invent results.
4. Follow Emil's motion decision framework: frequent actions should be immediate; use explicit transition properties, strong ease-out for entrances, subtle press feedback (100–160ms), and interruptible transitions. Longer cinematic motion belongs in the landing experience, not routine lab controls. Respect reduced motion.
5. Apply Impeccable-style critique and audit: hierarchy, typography, accessibility, interaction, responsive behavior, performance and generic visual patterns. Fix issues rather than merely reporting them.
6. Apply Taste-style finish gate: verify actual browser at 1440, 1024, 768 and 390 widths; inspect screenshots, check overflow, contrast, console errors, shader fallbacks and performance. Keep WebGL contexts limited and suspend offscreen decorative animation. Do not claim visual verification without evidence.
7. Run backend regression tests, production build and Playwright. Report remaining blockers explicitly.

## Upstream skill packages
This file is a project-specific synthesis, not a full installation of upstream packages. For compatible coding-agent environments, review upstream installers and hooks before running:
- npx skills add emilkowalski/skills
- npx impeccable install
- npx skills add https://github.com/Leonxlnx/taste-skill --skill design-taste-frontend

Read upstream instructions when available; do not run unreviewed hooks or enable telemetry automatically.

## Interaction acceptance criteria
Keyboard-operable workflows, visible focus and grouped focus-within; manage focus on dialogs and return it on close. Minimum 24px targets and 44px mobile targets; mobile inputs at least 16px; never restrict zoom or paste. Preserve input values and focus during rendering/hydration. Keep loading labels stable, delay indicators 200ms and retain visible indicators 350ms. Persist shareable configuration in URL and restore on history navigation. Use optimistic updates only for reversible, predictable mutations; never fabricate simulation results. Verify with browser tests.
