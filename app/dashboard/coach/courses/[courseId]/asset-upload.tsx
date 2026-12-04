"use client";
import {useState} from "react";
import {createClient} from "@/lib/supabase/client";
export default function AssetUpload({coachId,courseId}:{coachId:string;courseId:string}){
 const [busy,setBusy]=useState(false),[error,setError]=useState(""),[path,setPath]=useState(""),[type,setType]=useState("");
 async function upload(file?:File){
  if(!file)return;setError("");setBusy(true);
  try{
   const allowed=["application/pdf","image/jpeg","image/png","image/webp","video/mp4","video/webm","text/plain"];
   if(!allowed.includes(file.type))throw new Error("Format non accepté. Utilisez PDF, image, MP4, WebM ou texte.");
   if(file.size>100*1024*1024)throw new Error("Fichier trop volumineux (maximum 100 Mo).");
   const safe=file.name.replace(/[^a-zA-Z0-9._-]/g,"-");
   const objectPath=coachId+"/"+courseId+"/"+crypto.randomUUID()+"-"+safe;
   const s=createClient();
   const {error}=await s.storage.from("coach-course-files").upload(objectPath,file,{upsert:false,contentType:file.type});
   if(error)throw error;
   setPath(objectPath);
   setType(file.type==="application/pdf"?"pdf":file.type.startsWith("image/")?"image":file.type.startsWith("video/")?"video":"text");
  }catch(e){setError(e instanceof Error?e.message:"Échec de l'import.");}
  finally{setBusy(false);}
 }
 return <div className="asset-upload"><label>Importer un PDF, une image ou une vidéo<input type="file" accept=".pdf,image/*,video/mp4,video/webm,text/plain" disabled={busy} onChange={e=>upload(e.target.files?.[0])}/></label>{busy&&<small>Import en cours…</small>}{path&&<small className="upload-ok">Fichier importé. Enregistrez la leçon pour l'associer au cours.</small>}{error&&<small className="form-error">{error}</small>}<input type="hidden" name="media_url" value={path}/><input type="hidden" name="media_type" value={type}/></div>;
}