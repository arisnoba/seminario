import { toPublicProjects } from "@/lib/public-project";
import { readContent } from "./content-store";

/** Projects visitors may see, in the order set in the admin. */
export const getPublicProjects = async () => toPublicProjects((await readContent()).projects);
