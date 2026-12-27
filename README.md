# Maa Dental Clinic · Three.js demo

[Open the live preview](https://rish866.github.io/maa-dental-clinic-demo/)

GitHub Pages publishes the bundled preview from `docs/index.html` on the `main` branch. To rebuild the preview for publishing, run `npm run build -- docs/index.html` and commit the result with your source changes.

The standalone Maa-Dental-Clinic.html can open in Chrome or Edge with a double-click. Three.js is bundled inside it, so the preview works offline on devices with WebGL 2. The page shows a static tooth when 3D is unavailable.

The clinic name comes from the shared Google link. The services and hours are sample content. The appointment form runs locally and sends no data.

## Make changes

Unzip the source folder. Open a terminal in the folder with package.json and run:

```powershell
npm install
npm run build
```

Open dist/index.html after each build to see your changes.

## How the 3D tooth works

1. In main.js, **toothField()** places rounded shapes for the crown, four bumps on top, and two roots. For each point it returns a number that says whether that point is inside or outside the tooth.
2. **makeTooth()** samples those numbers on a 3D grid. The Three.js Marching Cubes helper turns the boundary into a mesh. The enamel material and lights give it depth.
3. **startViewer()** creates the scene (everything in 3D), camera (your viewpoint), and renderer (what draws onto the page). Dragging or pressing an arrow key changes the group's rotation and redraws the scene. On touchscreens, horizontal swipes turn the tooth and vertical swipes scroll the page.

Try changing the enamel color in **makeTooth()**, or change the **initial** angles inside **startViewer()** for a different starting view. Edit **index.html** for clinic copy and **styles.css** for layout and colors.
