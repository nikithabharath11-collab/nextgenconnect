import { Search, UserPlus, Calendar, FolderKanban, MapPin } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Link } from 'react-router';
import { useData } from '../context/DataContext';

export function HomePage() {
  const { connections, events, projects, travelRoutes, loading } = useData();

  const recommendedCollaborators = connections.slice(0, 4);
  const trendingEvents = events.slice(0, 3);
  const activeProjects = projects.slice(0, 2);
  const recentRoutes = travelRoutes.slice(0, 2);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="pt-20 pb-12 px-4 max-w-7xl mx-auto">
        {/* Search Bar */}
        <div className="mb-8">
          <div className="relative max-w-2xl mx-auto">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search people, events, projects..."
              className="w-full pl-12 pr-4 py-3 bg-card border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1E3A8A] shadow-sm"
            />
          </div>
        </div>

        {loading ? (
          <div className="text-center py-12 text-muted-foreground">Loading dashboard...</div>
        ) : (
          <>
            {/* Recommended Collaborators */}
            <section className="mb-10">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold">Recommended Collaborators</h2>
                <Link to="/discover" className="text-[#14B8A6] hover:underline text-sm">
                  View All
                </Link>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {recommendedCollaborators.map((person) => (
                  <div key={person.id} className="bg-card border border-border rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex items-center gap-3 mb-3">
                      <img
                        src={person.profileImage || 'https://via.placeholder.com/150'}
                        alt={person.name}
                        className="w-12 h-12 rounded-full object-cover"
                      />
                      <div className="flex-1 min-w-0">
                        <h3 className="font-medium truncate">{person.name}</h3>
                        <p className="text-sm text-muted-foreground truncate">{person.university}</p>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-1 mb-3">
                      {person.skills.slice(0, 3).map((skill, idx) => (
                        <span key={idx} className="px-2 py-1 bg-secondary text-xs rounded-md">
                          {skill}
                        </span>
                      ))}
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-[#14B8A6]">{person.compatibility}% Match</span>
                      <button className="p-2 bg-[#1E3A8A] hover:bg-[#1e3a8a]/90 text-white rounded-lg transition-colors">
                        <UserPlus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Trending Events */}
            <section className="mb-10">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold">Trending Events</h2>
                <Link to="/events" className="text-[#14B8A6] hover:underline text-sm">
                  View All
                </Link>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {trendingEvents.map((event) => (
                  <Link key={event.id} to={`/events/${event.id}`} className="group">
                    <div className="bg-card border border-border rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                      {event.image && (
                        <img
                          src={event.image}
                          alt={event.title}
                          className="w-full h-40 object-cover group-hover:scale-105 transition-transform"
                        />
                      )}
                      <div className="p-4">
                        <h3 className="font-medium mb-2 group-hover:text-[#1E3A8A] transition-colors">{event.title}</h3>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                          <Calendar className="w-4 h-4" />
                          <span>{event.date}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                          <MapPin className="w-4 h-4" />
                          <span>{event.location}</span>
                        </div>
                        <span className="text-sm text-[#14B8A6]">{event.registeredCount} attending</span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </section>

            {/* Active Projects */}
            <section className="mb-10">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold">Active Projects Near You</h2>
                <Link to="/projects" className="text-[#14B8A6] hover:underline text-sm">
                  View All
                </Link>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {activeProjects.map((project) => (
                  <div key={project.id} className="bg-card border border-border rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                    {project.image && (
                      <img
                        src={project.image}
                        alt={project.title}
                        className="w-full h-40 object-cover"
                      />
                    )}
                    <div className="p-4">
                      <h3 className="font-medium mb-2">{project.title}</h3>
                      <p className="text-sm text-muted-foreground mb-3">{project.description}</p>
                      <div className="flex flex-wrap gap-1 mb-3">
                        {project.skillsRequired.slice(0, 3).map((skill, idx) => (
                          <span key={idx} className="px-2 py-1 bg-secondary text-xs rounded-md">
                            {skill}
                          </span>
                        ))}
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">
                          {project.members}/{project.maxMembers} members
                        </span>
                        <button className="px-4 py-2 bg-[#14B8A6] hover:bg-[#14B8A6]/90 text-white rounded-lg transition-colors text-sm">
                          Join Project
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Travel Routes */}
            <section>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold">Travel Routes Nearby</h2>
                <Link to="/travel" className="text-[#14B8A6] hover:underline text-sm">
                  View All
                </Link>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {recentRoutes.map((route) => (
                  <div key={route.id} className="bg-card border border-border rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <MapPin className="w-5 h-5 text-[#14B8A6]" />
                        <span className="font-medium">{route.startLocation}</span>
                        <span className="text-muted-foreground">&rarr;</span>
                        <span className="font-medium">{route.destination}</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <div className="text-muted-foreground">
                        <div>{route.date}</div>
                        <div>{route.transport} &middot; {route.seatsAvailable} seats available</div>
                      </div>
                      <button className="px-4 py-2 bg-[#1E3A8A] hover:bg-[#1e3a8a]/90 text-white rounded-lg transition-colors">
                        Join
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  );
}
