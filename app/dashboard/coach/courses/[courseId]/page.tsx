import Link from "next/link";
import {notFound,redirect} from "next/navigation";
import {createClient} from "@/lib/supabase/server";
export default async function LearnerCourse({params}:{params:Promise<{courseId:string}>}){
 const {courseId}=await params;const s=await createClient();const {data:{user}}=await s.auth.getUser();if(!user)redirect("/login");
 const {data:course}=await s.from("courses").select("id,title,description,coach_id").eq("id",courseId).maybeSingle();if(!course)notFound();
 const {data:modules}=await s.from("course_modules").select("id,title,description,position").eq("course_id",courseId).order("position");
 const ids=modules?.map(m=>m.id)||[];const {data:lessons}=ids.length?await s.from("lessons").select("*").in("module_id",ids).order("position"):{data:[] as any[]};
 const media=await Promise.all((lessons||[]).map(async l=>{if(!l.media_url)return l; if(/^https?:\/\//i.test(l.media_url))return {...l,display_url:l.media_url}; const {data}=await s.storage.from("coach-course-files").createSignedUrl(l.media_url,3600);return {...l,display_url:data?.signedUrl||null};}));
 return <main className="workspace"><header className="workspace-header"><Link href="/dashboard"><img className="workspace-logo" src="/logo.svg" alt="Coach Environ"/></Link><Link className="btn secondary" href="/dashboard">Mes formations</Link></header><div className="workspace-main"><span className="form-kicker">FORMATION</span><h1>{course.title}</h1><p className="muted">{course.description}</p>{modules?.map(m=><section className="workspace-section" key={m.id}><h2>{m.title}</h2><p>{m.description}</p>{media.filter(l=>l.module_id===m.id).map(l=><article className="lesson-card" key={l.id}><h3>{l.title}</h3>{l.content&&<p>{l.content}</p>}{l.display_url&&<a href={l.display_url} target="_blank" rel="noreferrer">Ouvrir le support {l.media_type==="pdf"?"PDF":l.media_type==="video"?"vidéo":l.media_type==="image"?"image":"↗"}</a>}</article>)}</section>)}</div></main>;
}