"use client";
import { CreateRoomAction } from "@/app/Actions/RoomAction";
import { useRouter } from "next/navigation";

export default function CreateRoombtn({join, roomId , text,user,setError}:{join:boolean, roomId:string, text:string,user:string,setError:(value: string)=>void}) {
  const router = useRouter();
  return (
    <button
    
  type="button"
  onClick={async () => { 
    if (join==false && !user ) {
      setError("Enter User plz")
      return
    }
    if (join==true && !roomId){
      setError("Enter RoomId plz")
      return
    }

    if (join==true && !user){
      setError("Enter User plz")
      return
      
    }

  const directRoomId = join 
    ? await CreateRoomAction(roomId,user) 
    : await CreateRoomAction(uniqueIdGenerator(),user); 

    if (directRoomId == 'DONTGO') {
      setError("User alredy exit in the room")
      return
    }
  router.push(`/${directRoomId}`);
  localStorage.setItem('roomid',directRoomId);
  localStorage.setItem('user',user);

}}

  className={`group mt-6 flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl text-sm font-semibold transition-all duration-200 active:scale-[0.99] ${
    join
      ? "border border-white/[0.08] bg-[#1B2436] text-white hover:border-sky-400/30 hover:bg-[#222D42]"
      : "bg-white text-[#080C14] hover:bg-slate-100 hover:shadow-[0_0_24px_rgba(255,255,255,0.18)]"
  }`}
>
  <span className="select-none">{text}</span>
  <span
    aria-hidden="true"
    className="transition-transform duration-200 group-hover:translate-x-0.5"
  >
    →
  </span>
</button>
  );
}
const uniqueIdGenerator = (() => {


  let counter = 0;
  
  return () => {
    const shortTime = Date.now() % 1679616; // 1679616 is 26^4

    
    counter = (counter + 1) % 26; 
    
    const timePart = shortTime.toString(36);
    const counterPart = counter.toString(36);
    
    
    return `${timePart}${counterPart}`;
  };
})();

