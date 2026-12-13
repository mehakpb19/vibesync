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

  className="relative z-10 group h-12 w-full border-none bg-transparent p-0 outline-none cursor-pointer"
>
  <span
    className={`relative flex h-12 w-full items-center justify-center rounded-lg px-5 text-sm font-semibold transition duration-200 ${
      join
        ? "border border-[#78baff]/60 bg-[linear-gradient(135deg,#b4d7ff,#62a7ef)] text-[#07101d] shadow-[0_12px_30px_rgba(74,151,226,0.24),inset_0_1px_0_rgba(255,255,255,0.65)] hover:brightness-110"
        : "border border-[#72b8ff]/20 bg-[#111827] text-[#b9d7ff] hover:border-[#72b8ff]/45 hover:bg-[#17243a]"
    }`}
  >
    <span className="select-none">{text}</span>

    <svg
      viewBox="0 0 20 20"
      fill="currentColor"
      className="w-5 h-5 ml-2 -mr-1 transition duration-[250ms] group-hover:translate-x-1"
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

