# Big Home

[Open the editor](https://big-home.github.io/)

**New project** includes Garden House (20 × 20 m), Courtyard Villa (40 × 40 m, two floors and a double carport) and Studio Office (30 × 30 m, three floors). Enter whole meters for custom plots or resizing. Each meter spans ten tiles. Use Page Up and Page Down to choose the active level.

**Lighting** controls time, sun direction and the automatic day cycle. Select a lamp to switch it on or off. Doors and windows can be opened from their selection controls. Place an insert parallel to a wall to create an opening.

**Walk** starts a first-person visit on the selected floor. Use WASD or the on-screen arrows to move, drag to look, and click a lamp, window or door to operate it. Exit with Escape to switch floors. Walking respects walls and closed doors. Furniture and stairs are decorative during a walk.

Use **+** beside the floor selector to add a floor above the highest wall. If there are no walls, the next floor starts 250 cm higher. Use Page Up and Page Down to change floors. Paint the upper surface where needed and leave stair openings unpainted. Find Stairs under Structure.

Click furniture with the selection tool or a tile brush to show its controls. Press M to move, R to rotate or Delete to remove. With an object brush, clicking another model stacks it. Shift-click to stack identical models. Duplicate lets you choose where the copy goes.

The save and folder buttons export and import editable JSON files containing every floor. PNG downloads capture only the current view.

A browser-based home design game built with React, TypeScript, Three.js and Vite. The editor is a static web app. Its materials and 3D models are generated locally, and the app bundles its own fonts.

![The editable Garden House with a furnished interior, landscaping and swimming pool](docs/editor.png)

## Start locally

Use Node.js 24 or newer and npm. Run these commands in the project directory.

```sh
npm ci
npm run dev
```

Open [Big Home](http://127.0.0.1:5174/) in a WebGL 2 browser. If port 5174 is busy, use the address Vite prints.

## Design a home

The first visit opens an editable sample called **Garden House**. Choose **New project** to start with a blank plot or restore a fresh copy of the sample. The default 200 × 200 tiles cover 20 × 20 metres. Each tile measures 10 × 10 centimetres. Click the dimensions in the header to resize the plot around its centre. Shrinking the plot crops the edges.

| Action | Control |
| --- | --- |
| Paint or place | Click the plot |
| Draw a filled tile rectangle or a straight wall | Hold Shift and drag from start to end |
| Refinish a straight wall section | Choose Walls → Paint wall panel, select a color or material and click a wall |
| Rotate the camera | Drag |
| Pan | Right-drag, middle-drag or choose the hand tool |
| Zoom | Scroll over a point or use the + and − buttons |
| Switch between tiles, walls and objects | Tab or Shift + Tab |
| Undo or redo | Ctrl + Z or Ctrl + Y, also Cmd + Z or Cmd + Shift + Z |
| Paintbrush, eraser or hand | B, E or H |
| Rotate an object preview or selection | R |
| Toggle the grid or fit the plot | G or F |
| Cancel selection | Escape |
| Show help | ? |

Use **Top** for precise layout work. Zoom in to see individual tiles. The overview grid on grass marks metres. Use **Front**, **Left**, **Right** and **Corner** to check the model from other angles. On touch screens, tap to place, drag to rotate and use two fingers to pan or zoom.

- **Tiles** set the ground elevation in centimetres. The default is 0. Painting the same height twice keeps that elevation.
- **Walls** rise above the ground on a separate layer. Their default height is 250 cm. The eraser clears the active layer.
- **Objects** snap to tile footprints. Click a table with the TV brush to put the TV on top. Use **Move** and click the object and its destination. **Rotate** turns an object 90 degrees. **Delete** removes one object. Moving a support leaves its contents at the original location on the next available surface.
- The photo button next to undo and redo saves the camera view as a PNG without editor controls.

The editor automatically saves one project in browser storage for the current site. A new project replaces it. Undo history lasts until the page reloads. A PNG is a snapshot and cannot restore an editable project. Different browser profiles, ports and domains have separate storage.

## Check the project

```sh
npm test
npm run build
npm run test:browser
npm run preview
```

The browser test uses a fresh headless Chrome profile. Set the `BROWSER_CHANNEL` environment variable to `msedge` to use an installed Microsoft Edge browser instead. It serves `dist/` under `/big-home/` and checks painting, furniture stacking, keyboard shortcuts, camera actions, PNG export, resizing and local saving.

## Publish to GitHub Pages later

1. Push the project, including `package-lock.json` and `.github/workflows/pages.yml`, to your organization's GitHub repository. Leave `node_modules` and `dist` out of Git.
2. In the repository's **Settings → Pages**, choose **GitHub Actions** as the deployment source.
3. Open **Actions → Publish Big Home to GitHub Pages → Run workflow**. Select the branch to publish.

The workflow runs manually. It tests the design model, builds the app and deploys the contents of `dist/`. Vite uses relative asset paths so the same build works under `https://ORG.github.io/REPO/` or at the root of an `ORG.github.io` repository.

## Project structure

- `src/main.tsx` and `src/app.css` contain the interface and shortcuts.
- `src/design.ts` defines the object dimensions, editing operations, history and browser storage format.
- `src/Studio.ts` handles the camera, input, picking and PNG export.
- `src/land.ts` and `src/surfaces.ts` generate geometry and materials for tiles and walls.
- `src/models.ts` and `src/furniture.ts` build and render the furniture, landscaping and catalogue thumbnails.
- `src/starter.ts` assembles the editable example.
