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

  className="group relative z-10 h-11 w-full cursor-pointer border-none bg-transparent p-0 outline-none"
>
  <span
    className={`relative flex h-11 w-full items-center justify-center gap-1.5 rounded-lg px-2 text-xs font-semibold transition duration-200 sm:text-sm ${
      join
        ? "border border-white/10 bg-[#171f31] text-[#dce7f5] hover:border-[#72b8ff]/35 hover:bg-[#202b3b]"
        : "border border-white/20 bg-[#F3F7F5] text-[#090D0C] shadow-[inset_0_1px_0_rgba(255,255,255,0.8)] hover:bg-white"
    }`}
  >
    <span className="select-none">{text}</span>

    <svg
      viewBox="0 0 20 20"
      fill="currentColor"
      className="h-4 w-4 shrink-0 transition duration-[250ms] group-hover:translate-x-0.5"
      aria-hidden="true"
    >
      <path
        clipRule="evenodd"
        d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z"
        fillRule="evenodd"
      ></path>
    </svg>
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

