"use client";
import LibraryTab from "@/components/LibraryTab";
import { libraryNotes } from "@/data/library";
export default function LibraryPage(){ const notes=[{title:"Cervical Screening â€” Average Risk", content: libraryNotes}]; return <LibraryTab notes={notes}/>; }
