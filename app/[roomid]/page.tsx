import Rompage from "./Rompage";

export default async function RoomPage({
  params,
}: {
  params: Promise<{ roomid: string }>;
}) {
  const { roomid } = await params;

  return (
    <div className="min-h-screen w-full bg-[#080C14]">
      <Rompage roomid={roomid} />
    </div>
  );
}
