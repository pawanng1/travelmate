import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Button } from "../components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "../components/ui/dialog";
import { ImageWithFallback } from "../components/figma/ImageWithFallback";
import { Search, Star, MapPin, Plane, Users, DollarSign, Info } from "lucide-react";

// Mock data - ready for API replacement
const mockDestinations = [
  {
    id: 1,
    name: "Maldives",
    country: "Maldives",
    image: "https://images.unsplash.com/photo-1662460873952-78a8211ccecc?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx0cm9waWNhbCUyMGJlYWNoJTIwZGVzdGluYXRpb258ZW58MXx8fHwxNzYxODgzMTU2fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    description: "Paradise on Earth with crystal-clear waters and luxury resorts.",
    rating: 4.9,
    category: "beach",
    fullDescription: "The Maldives is a tropical paradise featuring over 1,000 coral islands. Known for its stunning white-sand beaches, crystal-clear turquoise waters, and luxurious overwater bungalows, it's the perfect destination for relaxation and underwater adventures.",
    bestTime: "November to April",
    activities: ["Snorkeling", "Scuba Diving", "Island Hopping", "Spa & Wellness", "Water Sports"],
    avgBudget: "$3000-5000"
  },
  {
    id: 2,
    name: "Swiss Alps",
    country: "Switzerland",
    image: "https://images.unsplash.com/photo-1647291718042-676c0428fc25?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtb3VudGFpbiUyMGxhbmRzY2FwZSUyMHRyYXZlbHxlbnwxfHx8fDE3NjE4Nzc5OTh8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    description: "Breathtaking mountain views and world-class skiing experiences.",
    rating: 4.8,
    category: "mountain",
    fullDescription: "The Swiss Alps offer spectacular mountain scenery, charming villages, and world-renowned ski resorts. Whether you're seeking adventure or tranquility, the Alps provide year-round activities from skiing and snowboarding to hiking and mountain biking.",
    bestTime: "December to March (skiing), June to September (hiking)",
    activities: ["Skiing", "Snowboarding", "Hiking", "Mountain Climbing", "Scenic Train Rides"],
    avgBudget: "$2500-4500"
  },
  {
    id: 3,
    name: "New York City",
    country: "United States",
    image: "https://images.unsplash.com/photo-1626971660776-39ad212c6bc8?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjaXR5JTIwc2t5bGluZSUyMHVyYmFufGVufDF8fHx8MTc2MTkwOTYwN3ww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    description: "The city that never sleeps with iconic landmarks and vibrant culture.",
    rating: 4.7,
    category: "city",
    fullDescription: "New York City is a vibrant metropolis offering world-class museums, Broadway shows, diverse cuisine, and iconic landmarks like the Statue of Liberty and Times Square. Experience the energy of the city that truly never sleeps.",
    bestTime: "April to June, September to November",
    activities: ["Museums", "Broadway Shows", "Shopping", "Fine Dining", "Sightseeing"],
    avgBudget: "$2000-3500"
  },
  {
    id: 4,
    name: "Paris",
    country: "France",
    image: "https://images.unsplash.com/photo-1431274172761-fca41d930114?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwYXJpcyUyMGVpZmZlbCUyMHRvd2VyfGVufDF8fHx8MTc2MTkwNzU3MHww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    description: "The City of Light featuring art, fashion, and romance.",
    rating: 4.9,
    category: "city",
    fullDescription: "Paris captivates visitors with its romantic ambiance, world-renowned art museums, exquisite cuisine, and iconic architecture. From the Eiffel Tower to the Louvre, every corner tells a story of art, history, and culture.",
    bestTime: "April to June, September to October",
    activities: ["Museums & Galleries", "Fine Dining", "Shopping", "River Cruises", "Historic Sites"],
    avgBudget: "$2500-4000"
  },
  {
    id: 5,
    name: "Tokyo",
    country: "Japan",
    image: "https://images.unsplash.com/photo-1623566713971-1f7ad1dc7bfb?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxqYXBhbiUyMHRva3lvJTIwdHJhdmVsfGVufDF8fHx8MTc2MTkxNDM5N3ww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    description: "A perfect blend of ancient traditions and cutting-edge technology.",
    rating: 4.8,
    category: "city",
    fullDescription: "Tokyo seamlessly blends ancient traditions with futuristic technology. Experience serene temples, vibrant street fashion, exceptional cuisine, and cutting-edge technology in this dynamic and fascinating city.",
    bestTime: "March to May, September to November",
    activities: ["Temples & Shrines", "Japanese Cuisine", "Shopping", "Technology Tours", "Cherry Blossoms"],
    avgBudget: "$2200-3800"
  },
  {
    id: 6,
    name: "Santorini",
    country: "Greece",
    image: "https://images.unsplash.com/photo-1613395877344-13d4a8e0d49e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzYW50b3JpbmklMjBncmVlY2V8ZW58MXx8fHwxNzYxODEyNzgzfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    description: "Stunning white-washed buildings overlooking the Aegean Sea.",
    rating: 4.9,
    category: "beach",
    fullDescription: "Santorini is famous for its dramatic clifftop villages, stunning sunsets, and volcanic beaches. The island offers romantic atmosphere, delicious Greek cuisine, and breathtaking views of the Aegean Sea.",
    bestTime: "April to November",
    activities: ["Sunset Viewing", "Wine Tasting", "Beach Hopping", "Greek Cuisine", "Photography"],
    avgBudget: "$2000-3500"
  },
  {
    id: 7,
    name: "Bali",
    country: "Indonesia",
    image: "https://images.unsplash.com/photo-1704253411612-e4deb715dcd8?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxiYWxpJTIwaW5kb25lc2lhfGVufDF8fHx8MTc2MTg3Nzk5N3ww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    description: "Tropical paradise with rich culture, beaches, and rice terraces.",
    rating: 4.7,
    category: "beach",
    fullDescription: "Bali offers a unique blend of spiritual culture, stunning landscapes, and tropical beaches. From ancient temples to rice terraces and vibrant arts scene, this Indonesian paradise has something for everyone.",
    bestTime: "April to October",
    activities: ["Surfing", "Temple Visits", "Yoga & Wellness", "Rice Terrace Tours", "Traditional Dance"],
    avgBudget: "$1500-2500"
  },
  {
    id: 8,
    name: "Patagonia",
    country: "Argentina",
    image: "https://images.unsplash.com/photo-1647291718042-676c0428fc25?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtb3VudGFpbiUyMGxhbmRzY2FwZSUyMHRyYXZlbHxlbnwxfHx8fDE3NjE4Nzc5OTh8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    description: "Wild landscapes with glaciers and incredible hiking trails.",
    rating: 4.8,
    category: "mountain",
    fullDescription: "Patagonia is a land of dramatic landscapes featuring glaciers, mountains, and pristine wilderness. Perfect for adventure seekers, this remote region offers some of the world's most spectacular hiking and wildlife viewing.",
    bestTime: "November to March",
    activities: ["Hiking", "Glacier Tours", "Wildlife Watching", "Photography", "Camping"],
    avgBudget: "$3000-5000"
  }
];

export function Explore() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [selectedDestination, setSelectedDestination] = useState<typeof mockDestinations[0] | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  // Filter destinations based on search and category
  const filteredDestinations = mockDestinations.filter((dest) => {
    const matchesSearch = dest.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         dest.country.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = category === "all" || dest.category === category;
    return matchesSearch && matchesCategory;
  });

  const handleViewDetails = (destination: typeof mockDestinations[0]) => {
    setSelectedDestination(destination);
    setIsDialogOpen(true);
  };

  const handlePlanTrip = (destination: typeof mockDestinations[0]) => {
    // Navigate to plan trip page with destination pre-filled
    navigate('/plan-trip', { 
      state: { 
        destination: `${destination.name}, ${destination.country}`,
        title: `Trip to ${destination.name}`
      } 
    });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl text-gray-900 mb-4">Explore Destinations</h1>
          <p className="text-xl text-gray-600">
            Discover amazing places around the world
          </p>
        </div>

        {/* Search and Filter Bar */}
        <Card className="p-6 mb-8">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <Input
                type="text"
                placeholder="Search destinations or countries..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger className="w-full md:w-[200px]">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                <SelectItem value="beach">Beach</SelectItem>
                <SelectItem value="city">City</SelectItem>
                <SelectItem value="mountain">Mountain</SelectItem>
              </SelectContent>
            </Select>
            <Button className="bg-blue-600 hover:bg-blue-700 text-white">
              Search
            </Button>
          </div>
        </Card>

        {/* Results Count */}
        <div className="mb-6">
          <p className="text-gray-600">
            Showing {filteredDestinations.length} {filteredDestinations.length === 1 ? 'destination' : 'destinations'}
          </p>
        </div>

        {/* Destinations Grid */}
        {filteredDestinations.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredDestinations.map((destination) => (
              <Card 
                key={destination.id} 
                className="overflow-hidden hover:shadow-xl transition-all duration-300 cursor-pointer group"
              >
                <div className="relative h-48 overflow-hidden">
                  <ImageWithFallback
                    src={destination.image}
                    alt={destination.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                  <div className="absolute top-3 right-3 bg-white px-3 py-1 rounded-full flex items-center gap-1">
                    <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                    <span>{destination.rating}</span>
                  </div>
                </div>
                <div className="p-4">
                  <h3 className="text-gray-900 mb-2">{destination.name}</h3>
                  <div className="flex items-center gap-1 text-gray-600 mb-3">
                    <MapPin className="w-4 h-4" />
                    <span>{destination.country}</span>
                  </div>
                  <p className="text-gray-600 mb-4">{destination.description}</p>
                  <div className="flex gap-2">
                    <Button 
                      onClick={() => handleViewDetails(destination)}
                      className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
                    >
                      View Details
                    </Button>
                    <Button 
                      onClick={() => handlePlanTrip(destination)}
                      variant="outline"
                      className="flex-1"
                    >
                      <Plane className="w-4 h-4 mr-2" />
                      Plan Trip
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="p-12 text-center">
            <p className="text-gray-600 mb-4">No destinations found matching your search.</p>
            <Button 
              onClick={() => {
                setSearchQuery("");
                setCategory("all");
              }}
              variant="outline"
            >
              Clear Filters
            </Button>
          </Card>
        )}
      </div>

      {/* Destination Details Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto">
          {selectedDestination && (
            <>
              <DialogHeader>
                <DialogTitle className="text-3xl">{selectedDestination.name}</DialogTitle>
              </DialogHeader>
              
              <div className="space-y-6 mt-4">
                {/* Destination Image */}
                <div className="relative h-64 rounded-lg overflow-hidden">
                  <ImageWithFallback
                    src={selectedDestination.image}
                    alt={selectedDestination.name}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-4 right-4 bg-white px-4 py-2 rounded-full flex items-center gap-2 shadow-lg">
                    <Star className="w-5 h-5 text-yellow-500 fill-yellow-500" />
                    <span className="text-lg">{selectedDestination.rating}</span>
                  </div>
                </div>

                {/* Location */}
                <div className="flex items-center gap-2 text-gray-600">
                  <MapPin className="w-5 h-5 text-blue-600" />
                  <span className="text-lg">{selectedDestination.country}</span>
                </div>

                {/* Full Description */}
                <div>
                  <h3 className="text-xl text-gray-900 mb-2">About</h3>
                  <p className="text-gray-600">{selectedDestination.fullDescription}</p>
                </div>

                {/* Quick Info Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Card className="p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Calendar className="w-5 h-5 text-blue-600" />
                      <h4 className="text-gray-900">Best Time to Visit</h4>
                    </div>
                    <p className="text-gray-600">{selectedDestination.bestTime}</p>
                  </Card>

                  <Card className="p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <DollarSign className="w-5 h-5 text-blue-600" />
                      <h4 className="text-gray-900">Average Budget</h4>
                    </div>
                    <p className="text-gray-600">{selectedDestination.avgBudget}</p>
                  </Card>

                  <Card className="p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Info className="w-5 h-5 text-blue-600" />
                      <h4 className="text-gray-900">Category</h4>
                    </div>
                    <p className="text-gray-600 capitalize">{selectedDestination.category}</p>
                  </Card>
                </div>

                {/* Activities */}
                <div>
                  <h3 className="text-xl text-gray-900 mb-3">Popular Activities</h3>
                  <div className="flex flex-wrap gap-2">
                    {selectedDestination.activities.map((activity, index) => (
                      <span 
                        key={index}
                        className="px-4 py-2 bg-blue-50 text-blue-700 rounded-full"
                      >
                        {activity}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3 pt-4">
                  <Button 
                    onClick={() => {
                      handlePlanTrip(selectedDestination);
                      setIsDialogOpen(false);
                    }}
                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
                  >
                    <Plane className="w-4 h-4 mr-2" />
                    Plan Trip to {selectedDestination.name}
                  </Button>
                  <Button 
                    onClick={() => setIsDialogOpen(false)}
                    variant="outline"
                  >
                    Close
                  </Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
