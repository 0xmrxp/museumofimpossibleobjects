// Shared gate that keeps only one exhibit WebGL context active at a time.
let activeOwner: object | null = null;
let activeDispose: (() => void) | null = null;

// Claim the active scene slot and dispose the previous exhibit first.
export function claimExhibitScene(owner: object, dispose: () => void): void {
  if (activeOwner !== owner) {
    activeDispose?.();
  }

  activeOwner = owner;
  activeDispose = dispose;
}

// Release the active scene slot when its exhibit leaves the viewport.
export function releaseExhibitScene(owner: object): void {
  if (activeOwner === owner) {
    activeOwner = null;
    activeDispose = null;
  }
}
