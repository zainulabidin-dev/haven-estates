# Five design tools — what was inspected and applied (31 Dec 2026)

| Tool | Inspected | Applied | Not integrated / why |
|---|---|---|---|
| Hallmark (github.com/nutlope/hallmark) | README: anti-AI-slop design skill, themes, audit | Anti-generic rules: editorial serif hierarchy, thin borders, no generic SaaS cards/gradients, intentional spacing, photography-led composition | It is an agent design skill, not a runtime component library; guidance applied in original CSS |
| Astryx (github.com/meta/astryx) | README: open-source design system, React 19 + StyleX, beta | Accessible component principles: labelled forms, focus states, consistent tables/badges/buttons in own component system | Beta + StyleX toolchain would conflict with this Vite/CSS-token stack; not installed |
| Hairline UI (hairlineui.com/ui) | Site: animated React components for shadcn/ui | Micro-interaction principles: reveal transitions, animated bars/metrics, hover lift, toast feedback in original code | shadcn/Tailwind component copy not used; interactions reimplemented to match Haven tokens |
| 21st.dev | Site reachable; component gallery patterns | Editorial hero with integrated glass search, showcase sections, location cards as original implementations | No component code copied (licensing/compatibility); patterns adapted |
| Unslop (unslop.design) | Rechecked 31 Dec 2026: domain returns 200 but empty title/no inspectable product guidance | Design-planning principles only: token-first system, navigation hierarchy, anti-generic decisions documented here | Could not verify installable tool/components, so no usage claimed |

No tool was blindly installed and no third-party component code was copied.
