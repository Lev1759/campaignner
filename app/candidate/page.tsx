import { redirect } from "next/navigation";

export default function LegacyCandidateRedirect() {
  redirect("/candidate-enrolment");
}