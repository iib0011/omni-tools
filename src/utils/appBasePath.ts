// The app's path comes from the <base href> in index.html, which the Docker
// image sets per deployment; "/" for a root deployment.
export function getRouterBasename(): string {
  return new URL(document.baseURI).pathname.replace(/\/$/, '');
}
