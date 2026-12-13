import Rompage from "./Rompage";

export default async function RoomPage({
  params,
}: {
  params: Promise<{ roomid: string }>;
}) {
  const { roomid } = await params;

  return (
    <div className="h-screen w-full overflow-hidden bg-[#090f1b]">
      <Rompage roomid={roomid} />
    </div>
  );
}
