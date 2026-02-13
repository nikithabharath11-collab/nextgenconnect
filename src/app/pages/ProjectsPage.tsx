import { useState } from 'react';
import { Plus, Users, X, Upload } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';

export function ProjectsPage() {
  const { projects, addProject, loading } = useData();
  const { user } = useAuth();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [projectForm, setProjectForm] = useState({
    title: '',
    description: '',
    skills: '',
    maxTeamSize: '',
    visibility: 'Public',
    image: '',
  });
  const [imagePreview, setImagePreview] = useState('');

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        setImagePreview(result);
        setProjectForm({ ...projectForm, image: result });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const visibilityMap: Record<string, 'Public' | 'University Only' | 'Private'> = {
      public: 'Public',
      university: 'University Only',
      private: 'Private',
      Public: 'Public',
      'University Only': 'University Only',
      Private: 'Private',
    };
    await addProject({
      title: projectForm.title,
      description: projectForm.description,
      image: projectForm.image,
      skillsRequired: projectForm.skills.split(',').map((s) => s.trim()).filter(Boolean),
      members: 1,
      maxMembers: parseInt(projectForm.maxTeamSize) || 5,
      status: 'Recruiting',
      visibility: visibilityMap[projectForm.visibility] || 'Public',
      owner: user?.fullName || '',
    });
    setShowCreateModal(false);
    setProjectForm({
      title: '',
      description: '',
      skills: '',
      maxTeamSize: '',
      visibility: 'Public',
      image: '',
    });
    setImagePreview('');
  };

  // Split projects: user's own vs others (for display)
  const myProjects = projects.filter((p) => p.owner === user?.fullName);
  const otherProjects = projects.filter((p) => p.owner !== user?.fullName);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="pt-20 pb-12 px-4 max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold">Projects</h1>
          <button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-[#1E3A8A] hover:bg-[#1e3a8a]/90 text-white rounded-lg transition-colors shadow-lg"
          >
            <Plus className="w-5 h-5" />
            Create Project
          </button>
        </div>

        {loading ? (
          <div className="text-center py-12 text-muted-foreground">Loading projects...</div>
        ) : (
          <>
            {/* My Projects */}
            <section className="mb-10">
              <h2 className="text-xl font-semibold mb-4">My Projects</h2>
              {myProjects.length === 0 ? (
                <p className="text-muted-foreground">No projects yet. Create your first project!</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {myProjects.map((project) => (
                    <div key={project.id} className="bg-card border border-border rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                      {project.image && (
                        <img
                          src={project.image}
                          alt={project.title}
                          className="w-full h-48 object-cover"
                        />
                      )}
                      <div className="p-6">
                        <div className="flex items-start justify-between mb-2">
                          <h3 className="font-semibold text-lg">{project.title}</h3>
                          <span className={`px-3 py-1 text-xs rounded-full ${
                            project.status === 'Active'
                              ? 'bg-[#14B8A6]/20 text-[#14B8A6]'
                              : project.status === 'Completed'
                              ? 'bg-green-500/20 text-green-500'
                              : 'bg-blue-500/20 text-blue-500'
                          }`}>
                            {project.status}
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground mb-4">{project.description}</p>

                        <div className="flex flex-wrap gap-1 mb-4">
                          {project.skillsRequired.map((skill, idx) => (
                            <span key={idx} className="px-2 py-1 bg-secondary text-xs rounded-md">
                              {skill}
                            </span>
                          ))}
                        </div>

                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Users className="w-4 h-4" />
                            <span>{project.members}/{project.maxMembers} members</span>
                          </div>
                          <button className="px-4 py-2 bg-secondary hover:bg-secondary/80 rounded-lg transition-colors text-sm">
                            Manage
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Other Projects (Discover) */}
            <section>
              <h2 className="text-xl font-semibold mb-4">Discover Projects</h2>
              {otherProjects.length === 0 ? (
                <p className="text-muted-foreground">No other projects to display.</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {otherProjects.map((project) => (
                    <div key={project.id} className="bg-card border border-border rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                      {project.image && (
                        <img
                          src={project.image}
                          alt={project.title}
                          className="w-full h-48 object-cover"
                        />
                      )}
                      <div className="p-6">
                        <div className="flex items-start justify-between mb-2">
                          <h3 className="font-semibold text-lg">{project.title}</h3>
                          <span className="px-3 py-1 bg-yellow-500/20 text-yellow-600 dark:text-yellow-500 text-xs rounded-full">
                            {project.status}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground mb-1">by {project.owner}</p>
                        <p className="text-sm text-muted-foreground mb-4">{project.description}</p>

                        <div className="flex flex-wrap gap-1 mb-4">
                          {project.skillsRequired.map((skill, idx) => (
                            <span key={idx} className="px-2 py-1 bg-secondary text-xs rounded-md">
                              {skill}
                            </span>
                          ))}
                        </div>

                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Users className="w-4 h-4" />
                            <span>{project.members}/{project.maxMembers} members</span>
                          </div>
                          <button className="px-4 py-2 bg-[#14B8A6] hover:bg-[#14B8A6]/90 text-white rounded-lg transition-colors text-sm">
                            Join
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </div>

      {/* Create Project Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-card rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-card border-b border-border p-6 flex items-center justify-between">
              <h2 className="text-xl font-semibold">Create New Project</h2>
              <button
                onClick={() => setShowCreateModal(false)}
                className="p-2 hover:bg-secondary rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm mb-2">Project Title</label>
                <input
                  type="text"
                  required
                  value={projectForm.title}
                  onChange={(e) => setProjectForm({ ...projectForm, title: e.target.value })}
                  className="w-full px-4 py-2 bg-input-background border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]"
                  placeholder="Enter project title"
                />
              </div>

              <div>
                <label className="block text-sm mb-2">Description</label>
                <textarea
                  required
                  value={projectForm.description}
                  onChange={(e) => setProjectForm({ ...projectForm, description: e.target.value })}
                  rows={4}
                  className="w-full px-4 py-2 bg-input-background border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]"
                  placeholder="Describe your project"
                />
              </div>

              <div>
                <label className="block text-sm mb-2">Project Image</label>
                <div className="flex items-center gap-4">
                  {imagePreview && (
                    <img
                      src={imagePreview}
                      alt="Preview"
                      className="w-32 h-20 rounded-lg object-cover"
                    />
                  )}
                  <label className="flex-1 cursor-pointer">
                    <div className="flex items-center justify-center gap-2 px-4 py-3 bg-secondary hover:bg-secondary/80 border border-input rounded-lg transition-colors">
                      <Upload className="w-4 h-4" />
                      <span className="text-sm">Upload Image</span>
                    </div>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-sm mb-2">Skills Required (comma-separated)</label>
                <input
                  type="text"
                  required
                  value={projectForm.skills}
                  onChange={(e) => setProjectForm({ ...projectForm, skills: e.target.value })}
                  className="w-full px-4 py-2 bg-input-background border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]"
                  placeholder="e.g. React, Node.js, MongoDB"
                />
              </div>

              <div>
                <label className="block text-sm mb-2">Max Team Size</label>
                <input
                  type="number"
                  required
                  min="2"
                  value={projectForm.maxTeamSize}
                  onChange={(e) => setProjectForm({ ...projectForm, maxTeamSize: e.target.value })}
                  className="w-full px-4 py-2 bg-input-background border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]"
                  placeholder="Enter max team size"
                />
              </div>

              <div>
                <label className="block text-sm mb-2">Visibility</label>
                <select
                  value={projectForm.visibility}
                  onChange={(e) => setProjectForm({ ...projectForm, visibility: e.target.value })}
                  className="w-full px-4 py-2 bg-input-background border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]"
                >
                  <option value="Public">Public</option>
                  <option value="University Only">University Only</option>
                  <option value="Private">Private</option>
                </select>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="submit"
                  className="flex-1 py-3 bg-[#1E3A8A] hover:bg-[#1e3a8a]/90 text-white rounded-lg transition-colors"
                >
                  Create Project
                </button>
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-6 py-3 border border-border hover:bg-secondary rounded-lg transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
