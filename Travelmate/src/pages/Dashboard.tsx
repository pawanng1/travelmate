import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Card } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Avatar, AvatarFallback } from "../components/ui/avatar";
import { 
  LayoutDashboard, 
  Plane, 
  MapPin, 
  Calendar,
  Settings,
  LogOut,
  Plus,
  TrendingUp,
  Users,
  Globe,
  Loader2,
  Edit,
  Trash2,
  X
} from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { projectId, publicAnonKey } from "../utils/supabase/info";
import { toast } from "sonner@2.0.3";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "../components/ui/dialog";

interface Trip {
  id: string;
  title: string;
  destination: string;
  startDate: string;
  endDate: string;
  budget?: string;
  travelers?: string;
  description?: string;
  itinerary?: any[];
  status: 'upcoming' | 'completed' | 'draft';
  createdAt: string;
  updatedAt: string;
}

export function Dashboard() {
  const navigate = useNavigate();
  const { user, signOut, session } = useAuth();
  const [activeTab, setActiveTab] = useState<"overview" | "trips" | "settings">("overview");
  const [trips, setTrips] = useState<Trip[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedTrip, setSelectedTrip] = useState<Trip | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  // Fetch trips from backend
  useEffect(() => {
    fetchTrips();
  }, [session]);

  const fetchTrips = async () => {
    if (!session?.access_token) {
      setIsLoading(false);
      return;
    }

    try {
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-1123061f/trips`, {
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch trips');
      }

      setTrips(data.trips || []);
    } catch (error) {
      console.error('Error fetching trips:', error);
      toast.error("Failed to load trips");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteTrip = async (tripId: string) => {
    if (!confirm("Are you sure you want to delete this trip?")) {
      return;
    }

    try {
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-1123061f/trips/${tripId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${session?.access_token}`,
        },
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to delete trip');
      }

      toast.success("Trip deleted successfully");
      fetchTrips(); // Refresh the list
    } catch (error) {
      console.error('Error deleting trip:', error);
      toast.error(error instanceof Error ? error.message : "Failed to delete trip");
    }
  };

  const handleViewTrip = (trip: Trip) => {
    setSelectedTrip(trip);
    setIsDialogOpen(true);
  };

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  // Calculate stats from trips
  const upcomingTrips = trips.filter(trip => trip.status === 'upcoming');
  const completedTrips = trips.filter(trip => trip.status === 'completed');
  const draftTrips = trips.filter(trip => trip.status === 'draft');
  const uniqueCountries = new Set(trips.map(trip => trip.destination.split(',').pop()?.trim())).size;
  const totalDays = trips.reduce((sum, trip) => {
    const start = new Date(trip.startDate);
    const end = new Date(trip.endDate);
    return sum + Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
  }, 0);

  const stats = [
    {
      label: "Total Trips",
      value: trips.length.toString(),
      icon: Plane,
      trend: `${upcomingTrips.length} upcoming`,
      color: "bg-blue-100 text-blue-600"
    },
    {
      label: "Countries",
      value: uniqueCountries.toString(),
      icon: Globe,
      trend: `${completedTrips.length} completed`,
      color: "bg-green-100 text-green-600"
    },
    {
      label: "Draft Trips",
      value: draftTrips.length.toString(),
      icon: MapPin,
      trend: "Save for later",
      color: "bg-purple-100 text-purple-600"
    },
    {
      label: "Days Planned",
      value: totalDays.toString(),
      icon: Calendar,
      trend: "Total travel days",
      color: "bg-orange-100 text-orange-600"
    }
  ];

  const sidebarItems = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "trips", label: "My Trips", icon: Plane },
    { id: "settings", label: "Settings", icon: Settings }
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-200 p-6 hidden md:block">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <Avatar className="w-12 h-12">
              <AvatarFallback className="bg-blue-600 text-white">
                {user?.user_metadata?.name?.charAt(0)?.toUpperCase() || user?.email?.charAt(0)?.toUpperCase() || 'U'}
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="text-gray-900">{user?.user_metadata?.name || 'User'}</p>
              <p className="text-gray-600">{user?.email}</p>
            </div>
          </div>
        </div>

        <nav className="space-y-2 mb-8">
          {sidebarItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id as any)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                activeTab === item.id
                  ? "bg-blue-50 text-blue-600"
                  : "text-gray-600 hover:bg-gray-50"
              }`}
            >
              <item.icon className="w-5 h-5" />
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="border-t border-gray-200 pt-6">
          <button onClick={handleSignOut} className="w-full flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-50 rounded-lg transition-colors">
            <LogOut className="w-5 h-5" />
            <span>Log Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 md:p-8">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl text-gray-900 mb-2">
              {activeTab === "overview" && "Dashboard Overview"}
              {activeTab === "trips" && "My Trips"}
              {activeTab === "settings" && "Settings"}
            </h1>
            <p className="text-gray-600">
              {activeTab === "overview" && "Welcome back! Here's your travel summary."}
              {activeTab === "trips" && "Manage your past and upcoming trips"}
              {activeTab === "settings" && "Manage your account preferences"}
            </p>
          </div>

          {/* Overview Tab */}
          {activeTab === "overview" && (
            <>
              {isLoading ? (
                <div className="flex justify-center items-center py-12">
                  <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
                </div>
              ) : (
                <>
                  {/* Stats Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    {stats.map((stat, index) => (
                      <Card key={index} className="p-6">
                        <div className="flex items-start justify-between mb-4">
                          <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${stat.color}`}>
                            <stat.icon className="w-6 h-6" />
                          </div>
                          <TrendingUp className="w-4 h-4 text-green-600" />
                        </div>
                        <h3 className="text-3xl text-gray-900 mb-1">{stat.value}</h3>
                        <p className="text-gray-600 mb-1">{stat.label}</p>
                        <p className="text-green-600">{stat.trend}</p>
                      </Card>
                    ))}
                  </div>

                  {/* Recent Trips */}
                  <Card className="p-6 mb-6">
                    <div className="flex justify-between items-center mb-6">
                      <h2 className="text-2xl text-gray-900">Upcoming Trips</h2>
                      <Link to="/plan-trip">
                        <Button className="bg-blue-600 hover:bg-blue-700 text-white">
                          <Plus className="w-4 h-4 mr-2" />
                          Add Trip
                        </Button>
                      </Link>
                    </div>

                    {upcomingTrips.length === 0 ? (
                      <div className="text-center py-8">
                        <p className="text-gray-600 mb-4">No upcoming trips yet</p>
                        <Link to="/plan-trip">
                          <Button className="bg-blue-600 hover:bg-blue-700 text-white">
                            <Plus className="w-4 h-4 mr-2" />
                            Plan Your First Trip
                          </Button>
                        </Link>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {upcomingTrips.map((trip) => (
                          <div key={trip.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                            <div className="flex items-center gap-4">
                              <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center">
                                <Plane className="w-6 h-6 text-white" />
                              </div>
                              <div>
                                <h3 className="text-gray-900 mb-1">{trip.title}</h3>
                                <p className="text-gray-600">{trip.destination}</p>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className="text-gray-600 mb-1">
                                {new Date(trip.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - {new Date(trip.endDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                              </p>
                              <Button variant="outline" size="sm" onClick={() => handleViewTrip(trip)}>
                                View Details
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </Card>
                </>
              )}
            </>
          )}

          {/* Trips Tab */}
          {activeTab === "trips" && (
            <>
              <div className="mb-6 flex justify-end">
                <Link to="/plan-trip">
                  <Button className="bg-blue-600 hover:bg-blue-700 text-white">
                    <Plus className="w-4 h-4 mr-2" />
                    Plan New Trip
                  </Button>
                </Link>
              </div>

              {isLoading ? (
                <div className="flex justify-center items-center py-12">
                  <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
                </div>
              ) : (
                <div className="space-y-6">
                  {draftTrips.length > 0 && (
                    <Card className="p-6">
                      <h2 className="text-xl text-gray-900 mb-4">Draft Trips</h2>
                      <div className="space-y-3">
                        {draftTrips.map((trip) => (
                          <div key={trip.id} className="p-4 bg-gray-50 rounded-lg">
                            <div className="flex justify-between items-start">
                              <div>
                                <h3 className="text-gray-900 mb-2">{trip.title}</h3>
                                <div className="flex items-center gap-2 text-gray-600 mb-1">
                                  <MapPin className="w-4 h-4" />
                                  <span>{trip.destination}</span>
                                </div>
                                {trip.startDate && trip.endDate && (
                                  <div className="flex items-center gap-2 text-gray-600">
                                    <Calendar className="w-4 h-4" />
                                    <span>
                                      {new Date(trip.startDate).toLocaleDateString()} - {new Date(trip.endDate).toLocaleDateString()}
                                    </span>
                                  </div>
                                )}
                              </div>
                              <div className="flex gap-2">
                                <Button variant="outline" size="sm" onClick={() => handleViewTrip(trip)}>View</Button>
                                <Button variant="outline" size="sm" onClick={() => handleDeleteTrip(trip.id)}>
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </Card>
                  )}

                  <Card className="p-6">
                    <h2 className="text-xl text-gray-900 mb-4">Upcoming Trips</h2>
                    {upcomingTrips.length === 0 ? (
                      <p className="text-gray-600 text-center py-4">No upcoming trips</p>
                    ) : (
                      <div className="space-y-3">
                        {upcomingTrips.map((trip) => (
                          <div key={trip.id} className="p-4 bg-gray-50 rounded-lg">
                            <div className="flex justify-between items-start">
                              <div>
                                <h3 className="text-gray-900 mb-2">{trip.title}</h3>
                                <div className="flex items-center gap-2 text-gray-600 mb-1">
                                  <MapPin className="w-4 h-4" />
                                  <span>{trip.destination}</span>
                                </div>
                                <div className="flex items-center gap-2 text-gray-600">
                                  <Calendar className="w-4 h-4" />
                                  <span>
                                    {new Date(trip.startDate).toLocaleDateString()} - {new Date(trip.endDate).toLocaleDateString()}
                                  </span>
                                </div>
                              </div>
                              <div className="flex gap-2">
                                <Button variant="outline" size="sm" onClick={() => handleViewTrip(trip)}>View</Button>
                                <Button variant="outline" size="sm" onClick={() => handleDeleteTrip(trip.id)}>
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </Card>

                  <Card className="p-6">
                    <h2 className="text-xl text-gray-900 mb-4">Past Trips</h2>
                    {completedTrips.length === 0 ? (
                      <p className="text-gray-600 text-center py-4">No completed trips yet</p>
                    ) : (
                      <div className="space-y-3">
                        {completedTrips.map((trip) => (
                          <div key={trip.id} className="p-4 bg-gray-50 rounded-lg opacity-75">
                            <div className="flex justify-between items-start">
                              <div>
                                <h3 className="text-gray-900 mb-2">{trip.title}</h3>
                                <div className="flex items-center gap-2 text-gray-600 mb-1">
                                  <MapPin className="w-4 h-4" />
                                  <span>{trip.destination}</span>
                                </div>
                                <div className="flex items-center gap-2 text-gray-600">
                                  <Calendar className="w-4 h-4" />
                                  <span>
                                    {new Date(trip.startDate).toLocaleDateString()} - {new Date(trip.endDate).toLocaleDateString()}
                                  </span>
                                </div>
                              </div>
                              <div className="flex gap-2">
                                <Button variant="outline" size="sm" onClick={() => handleViewTrip(trip)}>View</Button>
                                <Button variant="outline" size="sm" onClick={() => handleDeleteTrip(trip.id)}>
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </Card>
                </div>
              )}
            </>
          )}

          {/* Settings Tab */}
          {activeTab === "settings" && (
            <Card className="p-6">
              <div className="space-y-6">
                <div>
                  <h2 className="text-xl text-gray-900 mb-4">Account Settings</h2>
                  <p className="text-gray-600 mb-4">
                    Settings functionality coming soon. This section will allow you to manage your profile, preferences, and notifications.
                  </p>
                </div>
              </div>
            </Card>
          )}
        </div>
      </main>

      {/* Trip Details Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
          {selectedTrip && (
            <>
              <DialogHeader>
                <DialogTitle className="text-2xl">{selectedTrip.title}</DialogTitle>
              </DialogHeader>
              
              <div className="space-y-6 mt-4">
                {/* Trip Info */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-gray-600 mb-1">Destination</p>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-blue-600" />
                      <p className="text-gray-900">{selectedTrip.destination}</p>
                    </div>
                  </div>
                  
                  <div>
                    <p className="text-gray-600 mb-1">Dates</p>
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-blue-600" />
                      <p className="text-gray-900">
                        {new Date(selectedTrip.startDate).toLocaleDateString()} - {new Date(selectedTrip.endDate).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  {selectedTrip.budget && (
                    <div>
                      <p className="text-gray-600 mb-1">Budget</p>
                      <p className="text-gray-900">${selectedTrip.budget}</p>
                    </div>
                  )}

                  {selectedTrip.travelers && (
                    <div>
                      <p className="text-gray-600 mb-1">Travelers</p>
                      <p className="text-gray-900">{selectedTrip.travelers}</p>
                    </div>
                  )}
                </div>

                {selectedTrip.description && (
                  <div>
                    <p className="text-gray-600 mb-2">Description</p>
                    <p className="text-gray-900">{selectedTrip.description}</p>
                  </div>
                )}

                {/* Itinerary */}
                {selectedTrip.itinerary && selectedTrip.itinerary.length > 0 && (
                  <div>
                    <h3 className="text-xl text-gray-900 mb-3">Itinerary</h3>
                    <div className="space-y-3">
                      {selectedTrip.itinerary.map((item, index) => (
                        <div key={item.id || index} className="p-4 bg-gray-50 rounded-lg">
                          <div className="flex justify-between items-start mb-2">
                            <h4 className="text-gray-900">Day {index + 1}</h4>
                            {item.time && <span className="text-gray-600">{item.time}</span>}
                          </div>
                          {item.activity && (
                            <p className="text-gray-900 mb-1">{item.activity}</p>
                          )}
                          {item.notes && (
                            <p className="text-gray-600">{item.notes}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Status Badge */}
                <div>
                  <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm ${
                    selectedTrip.status === 'upcoming' ? 'bg-blue-100 text-blue-800' :
                    selectedTrip.status === 'completed' ? 'bg-green-100 text-green-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {selectedTrip.status.charAt(0).toUpperCase() + selectedTrip.status.slice(1)}
                  </span>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
