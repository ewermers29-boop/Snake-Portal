# Snake-Portal sandbox piece

`output.js` contains a standalone Three.js piece for the group's sandbox. It keeps the required first line:

```js
export function make({ THREE, anchor, hue }) {
```

The file has no imports and creates no lights. It expects the sandbox to inject `THREE` and an `Object3D` anchor. The `hue` argument is treated as the sandbox slider value from `0` to `1`; the piece updates its colors and scale when `make` is called again with a new value.

The portal and pedestal fit within a roughly 3.4 by 3.4 unit footprint, leaving ample room inside the stated 12 by 12 floor marks. All geometry is created directly in `output.js`.

## Repository

This workspace is the `ewermers29-boop/Snake-Portal` repository:

```bash
git clone https://github.com/ewermers29-boop/Snake-Portal.git
```

The repository's existing default branch did not have a README. The sandbox URL and starter file are not in the repository yet.

## Sandbox workflow

1. Clone the group's repository and open it in VS Code when the repo is available.
2. Open the sandbox link from that repo's README. Choose **Open your file** and select `output.js`.
3. Confirm the sandbox passes its `0`–`1` slider value as `hue` to `make({ THREE, anchor, hue })`. Saving should reload the sandbox.
4. Capture screenshots with the slider and number visible at `0` and `1`.
5. Pull the latest changes, create a branch, commit, push, and open a pull request.

The `hue`-as-slider mapping is an assumption to verify against the group's starter when it arrives.
