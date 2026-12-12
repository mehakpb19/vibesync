import Rompage from "./Rompage";

export default async function RoomPage({
  params,
}: {
  params: Promise<{ roomid: string }>;
}) {
  const { roomid } = await params;

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-bg">
      <Rompage roomid={roomid} />
    </div>
  );
}
