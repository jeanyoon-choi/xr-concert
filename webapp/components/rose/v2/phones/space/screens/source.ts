import type { Camera, Material } from "three";

// The seam between the objects and what their glass shows. The scene
// (stage.ts) and the phones (phones.ts) know only this: a source gives the
// material the glass is drawn with, and is told the camera once a frame.
// Another way of making the screens — a texture, a shader — is another
// source; nothing else changes.

export type ScreenSource = {
  /** What every phone's glass is drawn with in the WebGL picture. */
  readonly glass: Material;
  /** The picture's size, in CSS px. */
  resize(width: number, height: number): void;
  /** Once a frame, after the camera has moved and before the picture is drawn. */
  update(camera: Camera): void;
  dispose(): void;
};
