import { notFound } from "next/navigation";

/** Spec route `/404`: renders the custom not-found page with a 404 status. */
export default function Page404(): never {
  notFound();
}
