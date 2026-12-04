import SignupForm from "../signup-form";
export default async function LearnerSignupPage({searchParams}:{searchParams:Promise<{code?:string}>}) {
 const {code}=await searchParams;
 return <SignupForm role="learner" invitationCode={code||""}/>;
}