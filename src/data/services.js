// Edited through the site manager; the JSON is the source of truth.
import data from "./services.json";

export const SERVICES = data.services;
export const servicePhotos = data.photos ?? [];
