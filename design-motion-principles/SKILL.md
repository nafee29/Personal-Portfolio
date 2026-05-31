---
name: design-motion-principles
description: Apply motion design principles to UI animations (purposeful transitions, hierarchy, continuity, accessibility, and performance).
---

# design-motion-principles

Use this skill to design and implement interface motion that is clear, purposeful, accessible, and performant.

## When to use

- The user asks for animations, transitions, micro-interactions, or “make it feel smoother/snappier/premium”.
- The UI feels jumpy, confusing, or “teleport-y” and needs spatial continuity.
- The user wants motion guidelines (durations, easing, choreography) for a design system.
- The user wants to add motion to a component library (buttons, modals, drawers, toasts, lists).
- The user wants help respecting reduced motion preferences.

## Instructions

1. Clarify the intent of motion
	- Identify the user goal: orientation, feedback, causality, hierarchy, delight (only if it doesn’t distract).
	- Prefer “explain change” over decoration.

2. Choose a motion pattern that preserves continuity
	- Prefer transforms/opacity over layout shifts.
	- Make state changes feel connected (source → destination) with coordinated entry/exit.
	- When elements appear/disappear, avoid abrupt jumps; use subtle fade/scale/slide that matches the UI’s spatial model.

3. Establish consistent timing and easing
	- Use fewer, consistent motion tokens rather than bespoke values everywhere.
	- Short interactions (hover/press): very fast.
	- Component transitions (popover/modal/drawer): short-to-medium.
	- Page/route transitions: medium, but keep usability and responsiveness first.
	- Use ease-out for entering/settling, ease-in for exiting; avoid “bouncy” easing unless the product tone calls for it.

4. Communicate hierarchy with motion
	- Primary changes get slightly more emphasis; secondary changes are quieter.
	- Stagger lists only when it improves readability; keep total time bounded.
	- Don’t animate everything: motion should guide attention, not compete for it.

5. Provide immediate feedback for direct manipulation
	- Press/drag/resize should feel 1:1 with input.
	- Use small scale/opacity changes for press states; keep them fast.

6. Accessibility: respect reduced motion
	- Always support `prefers-reduced-motion: reduce`.
	- In reduced motion, remove large spatial movement; keep instant transitions or subtle fades.
	- Avoid motion that could trigger discomfort (large parallax, continuous background motion) unless it can be disabled.

7. Performance + implementation guidance
	- Prefer animating `transform` and `opacity`.
	- Avoid animating layout-affecting properties (e.g., `top`, `left`, `width`, `height`) unless necessary.
	- Keep animations cancelable/interruptible; don’t block interaction.
	- If using JS animation libraries, avoid per-frame React state updates; use the library’s optimized primitives.

8. Deliverables
	- Provide: recommended motion tokens (durations/easing), the chosen motion pattern(s), and concrete implementation.
	- Include reduced-motion variants and any component API changes.
	- If uncertain, propose 1–2 options (subtle vs expressive) and call out tradeoffs.
