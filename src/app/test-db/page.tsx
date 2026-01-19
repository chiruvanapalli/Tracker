import { connectDB } from "@/lib/db";
import { User } from "@/lib/models/User";
export default async function TestDBPage() {
  await connectDB();

  const users = await User.find();

  return (
    <div className="p-6">
      <h1 className="text-xl font-bold">DB Connected ✅</h1>
      <p>Users count: {users.length}</p>
    </div>
  );
}
