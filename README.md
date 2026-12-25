# Museum of Impossible Objects

Bring an ordinary object. Leave with an impossible exhibit.

Museum of Impossible Objects is an interactive digital museum that turns a photo of an everyday object into a playable 3D paradox exhibit. Visitors can explore the exhibit, change the conditions that sustain the illusion, guess how the trick works, and reveal the perception or physics principle behind it.

## Project status

This project is in early development for the Nebius AI Builder Hackathon. The museum shell and the first two playable exhibits are available in the public demo. Gravity Reversal Room includes an interactive Three.js scene, a gravity control, a falling ball test, a guess step, and a reveal mode. Penrose Staircase adds a looping walker, pace control, a guess step, and a reveal mode that exposes the hidden height gap. Photo analysis and the remaining four exhibits are still in development.

## The experience

1. A visitor uploads a photo of an ordinary object or selects an example object.
2. A vision model identifies the object, its normal function, its materials, its important parts, and the physical assumptions attached to it.
3. The system proposes three impossible transformations that fit the object.
4. The visitor selects one transformation.
5. A structured exhibit specification is validated before it reaches the renderer.
6. The visitor plays with the resulting 3D exhibit.
7. The visitor guesses how the trick works.
8. The museum reveals the hidden mechanism and explains the underlying principle with cited sources.
9. The visitor can share an exhibit card and a public exhibit link.

## Exhibit collection

The first collection will contain six original parametric exhibits.

1. Gravity Reversal Room
2. Penrose Staircase
3. Ames Scale Room
4. Impossible Interior
5. Rogue Shadow
6. Self Supporting Structure

Each exhibit breaks one clear rule. Each exhibit also includes a reveal mode that shows how the illusion is constructed.

## How it works

The system separates visual understanding from scene construction. The model understands the object and proposes a bounded exhibit specification. Deterministic software validates that specification and builds the scene from original parametric templates. The model never supplies arbitrary code for the renderer to execute.

The planned pipeline is:

1. Validate and compress the uploaded image.
2. Analyze the object with NVIDIA Nemotron 3.5 Super VL through Nebius Token Factory.
3. Let the visitor correct the object profile when needed.
4. Generate transformation options from the approved exhibit catalogue.
5. Generate and validate a structured exhibit specification.
6. Render the exhibit with Three.js.
7. Record the visitor guess before the reveal.
8. Retrieve science sources with Tavily.
9. Present the reveal, the explanation, and the sources.

## Technology

1. Next.js
2. React
3. TypeScript
4. Three.js
5. Nebius Token Factory
6. NVIDIA Nemotron 3.5 Super VL
7. Tavily
8. PostgreSQL
9. Zod

## Design direction

The interface follows a restrained editorial system inspired by base.org and translated for a science museum. The visual language uses an open white canvas, black text, large grotesk typography, small uppercase mono labels, hairline rules, generous whitespace, flat panels, and electric blue accents reserved for primary actions, active states, data markers, and reveal moments.

The project does not use the Base logo, proprietary Base fonts, Base assets, or Base brand identity. Open source fonts with a compatible grotesk and mono character will be used instead.

## Code standards

1. All code comments are written in clear English.
2. All commit messages are written in clear English.
3. File names, function names, variable names, type names, and component names use descriptive English.
4. Comments explain purpose, reasons, limits, and important behavior.
5. TypeScript strict mode is required.
6. Formatting and linting must pass before merge.
7. User interface code, domain logic, AI pipeline code, validation, data access, and 3D rendering remain separated by responsibility.
8. Exhibit templates share one contract and live in separate modules.
9. Magic numbers are replaced with named constants.
10. Errors are handled explicitly with clear recovery paths.
11. Secrets and private data never enter the repository.
12. Relevant tests must pass before a change is considered complete.

## Privacy and safety

Visitor photos are private by default. A photo is not published unless the visitor explicitly chooses to share it. The product will warn visitors not to upload faces, identity documents, addresses, or sensitive personal objects.

The museum also separates visual illusion from scientific claim. Every reveal explains whether the effect comes from camera position, hidden geometry, altered simulation rules, lighting, scale, or another constructed mechanism.

## Run locally

Install dependencies and start the development server.

```bash
npm install
npm run dev
```

Open the local address printed by Next.js. The open exhibits work without API credentials. Future Nebius and Tavily credentials belong in a local environment file based on the included example file. Never commit real credentials.

Run the project checks before opening a pull request.

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

## Roadmap

1. Complete the remaining four exhibit templates.
2. Connect the object analysis pipeline.
3. Add transformation selection for uploaded objects.
4. Add cited science explanations.
5. Add exhibit cards and shareable links.
6. Run a public benchmark for accuracy, latency, reliability, and inference cost.
7. Polish the hosted demo and documentation for hackathon judging.

## Contributing

Contributions should preserve the product principles, the design system, and the code standards described in this document. Please open an issue before proposing a large feature, a new exhibit template, or a change to the exhibit specification.

## License

This project is available under the [MIT License](LICENSE).
