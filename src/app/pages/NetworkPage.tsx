import { MessageSquare, UserMinus, Check, X } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { useData } from '../context/DataContext';

export function NetworkPage() {
  const { connections, pendingRequests, acceptConnectionRequest, rejectConnectionRequest, loading } = useData();

  const myConnections = connections.filter((c) => c.isConnected);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="pt-20 pb-12 px-4 max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">My Network</h1>

        {loading ? (
          <div className="text-center py-12 text-muted-foreground">Loading network...</div>
        ) : (
          <>
            {/* Pending Requests */}
            <section className="mb-10">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold">
                  Pending Requests
                  <span className="ml-2 px-2 py-1 bg-[#14B8A6]/20 text-[#14B8A6] text-sm rounded-full">
                    {pendingRequests.length}
                  </span>
                </h2>
              </div>
              {pendingRequests.length === 0 ? (
                <p className="text-muted-foreground">No pending requests.</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {pendingRequests.map((request) => (
                    <div key={request.id} className="bg-card border border-border rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow">
                      <div className="flex items-start gap-4 mb-4">
                        <img
                          src={request.profileImage || 'https://via.placeholder.com/150'}
                          alt={request.name}
                          className="w-16 h-16 rounded-full object-cover"
                        />
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold mb-1">{request.name}</h3>
                          <p className="text-sm text-muted-foreground mb-1">{request.university}</p>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-1 mb-4">
                        {request.skills.map((skill, idx) => (
                          <span key={idx} className="px-2 py-1 bg-secondary text-xs rounded-md">
                            {skill}
                          </span>
                        ))}
                      </div>

                      <div className="flex gap-2">
                        <button
                          onClick={() => acceptConnectionRequest(request.id)}
                          className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-[#14B8A6] hover:bg-[#14B8A6]/90 text-white rounded-lg transition-colors"
                        >
                          <Check className="w-4 h-4" />
                          Accept
                        </button>
                        <button
                          onClick={() => rejectConnectionRequest(request.id)}
                          className="flex items-center justify-center px-4 py-2 border border-border hover:bg-secondary rounded-lg transition-colors"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Connections */}
            <section>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold">
                  My Connections
                  <span className="ml-2 text-muted-foreground text-base">
                    ({myConnections.length})
                  </span>
                </h2>
                <input
                  type="text"
                  placeholder="Search connections..."
                  className="px-4 py-2 bg-card border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]"
                />
              </div>

              {myConnections.length === 0 ? (
                <p className="text-muted-foreground">No connections yet. Discover collaborators to connect!</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {myConnections.map((connection) => (
                    <div key={connection.id} className="bg-card border border-border rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow">
                      <div className="flex items-start gap-4 mb-4">
                        <img
                          src={connection.profileImage || 'https://via.placeholder.com/150'}
                          alt={connection.name}
                          className="w-14 h-14 rounded-full object-cover"
                        />
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold mb-1">{connection.name}</h3>
                          <p className="text-sm text-muted-foreground mb-1">{connection.university}</p>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-1 mb-4">
                        {connection.skills.map((skill, idx) => (
                          <span key={idx} className="px-2 py-1 bg-secondary text-xs rounded-md">
                            {skill}
                          </span>
                        ))}
                      </div>

                      <div className="flex gap-2">
                        <button className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-[#1E3A8A] hover:bg-[#1e3a8a]/90 text-white rounded-lg transition-colors">
                          <MessageSquare className="w-4 h-4" />
                          Message
                        </button>
                        <button className="p-2 border border-border hover:bg-secondary rounded-lg transition-colors group">
                          <UserMinus className="w-4 h-4 group-hover:text-destructive" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </div>
  );
}
