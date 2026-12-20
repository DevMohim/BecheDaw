import { unauthorized } from "next/navigation";

/** Spec route `/unauthorized`: renders the custom 401 page. */
export default function PageUnauthorized(): never {
  unauthorized();
}
