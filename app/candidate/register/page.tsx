import { redirect } from "next/navigation";

export default function LegacyCandidateRegisterRedirect() {
  redirect("/candidate-enrolment");
}