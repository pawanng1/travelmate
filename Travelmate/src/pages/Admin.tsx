import { useState } from "react";
import { Card } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/table";
import { Badge } from "../components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { Edit, Trash2, Plus, Search, Users, MapPin, BarChart3 } from "lucide-react";

// Mock data - ready for API replacement
const mockUsers = [
  { id: 1, name: "John Doe", email: "john@example.com", trips: 5, status: "active", joinDate: "2024-01-15" },
  { id: 2, name: "Jane Smith", email: "jane@example.com", trips: 8, status: "active", joinDate: "2024-02-20" },
  { id: 3, name: "Bob Johnson", email: "bob@example.com", trips: 3, status: "inactive", joinDate: "2023-12-10" },
  { id: 4, name: "Alice Brown", email: "alice@example.com", trips: 12, status: "active", joinDate: "2023-11-05" },
];

const mockDestinations = [
  { id: 1, name: "Paris", country: "France", category: "City", rating: 4.9, visits: 1250, status: "active" },
  { id: 2, name: "Tokyo", country: "Japan", category: "City", rating: 4.8, visits: 980, status: "active" },
  { id: 3, name: "Maldives", country: "Maldives", category: "Beach", rating: 4.9, visits: 756, status: "active" },
  { id: 4, name: "Swiss Alps", country: "Switzerland", category: "Mountain", rating: 4.8, visits: 634, status: "active" },
];

export function Admin() {
  const [searchQuery, setSearchQuery] = useState("");

  const stats = [
    {
      label: "Total Users",
      value: "1,234",
      change: "+12% from last month",
      icon: Users,
      color: "bg-blue-100 text-blue-600"
    },
    {
      label: "Total Destinations",
      value: "156",
      change: "+8 this month",
      icon: MapPin,
      color: "bg-green-100 text-green-600"
    },
    {
      label: "Total Trips",
      value: "5,678",
      change: "+23% from last month",
      icon: BarChart3,
      color: "bg-purple-100 text-purple-600"
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl text-gray-900 mb-2">Admin Dashboard</h1>
          <p className="text-xl text-gray-600">
            Manage users, destinations, and platform data
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {stats.map((stat, index) => (
            <Card key={index} className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${stat.color}`}>
                  <stat.icon className="w-6 h-6" />
                </div>
              </div>
              <h3 className="text-3xl text-gray-900 mb-1">{stat.value}</h3>
              <p className="text-gray-600 mb-1">{stat.label}</p>
              <p className="text-green-600">{stat.change}</p>
            </Card>
          ))}
        </div>

        {/* Tabs for Users and Destinations */}
        <Card className="p-6">
          <Tabs defaultValue="users" className="w-full">
            <TabsList className="mb-6">
              <TabsTrigger value="users">Users</TabsTrigger>
              <TabsTrigger value="destinations">Destinations</TabsTrigger>
            </TabsList>

            {/* Users Tab */}
            <TabsContent value="users">
              <div className="space-y-4">
                {/* Search and Actions */}
                <div className="flex flex-col sm:flex-row justify-between gap-4">
                  <div className="relative flex-1 max-w-md">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <Input
                      type="text"
                      placeholder="Search users..."
                      className="pl-10"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>
                  <Button className="bg-blue-600 hover:bg-blue-700 text-white">
                    <Plus className="w-4 h-4 mr-2" />
                    Add User
                  </Button>
                </div>

                {/* Users Table */}
                <div className="border rounded-lg overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Trips</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Join Date</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {mockUsers.map((user) => (
                        <TableRow key={user.id}>
                          <TableCell>{user.name}</TableCell>
                          <TableCell>{user.email}</TableCell>
                          <TableCell>{user.trips}</TableCell>
                          <TableCell>
                            <Badge variant={user.status === "active" ? "default" : "secondary"}>
                              {user.status}
                            </Badge>
                          </TableCell>
                          <TableCell>{new Date(user.joinDate).toLocaleDateString()}</TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              <Button size="sm" variant="outline">
                                <Edit className="w-4 h-4" />
                              </Button>
                              <Button size="sm" variant="outline">
                                <Trash2 className="w-4 h-4 text-red-600" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            </TabsContent>

            {/* Destinations Tab */}
            <TabsContent value="destinations">
              <div className="space-y-4">
                {/* Search and Actions */}
                <div className="flex flex-col sm:flex-row justify-between gap-4">
                  <div className="relative flex-1 max-w-md">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <Input
                      type="text"
                      placeholder="Search destinations..."
                      className="pl-10"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>
                  <Button className="bg-blue-600 hover:bg-blue-700 text-white">
                    <Plus className="w-4 h-4 mr-2" />
                    Add Destination
                  </Button>
                </div>

                {/* Destinations Table */}
                <div className="border rounded-lg overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Country</TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead>Rating</TableHead>
                        <TableHead>Visits</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {mockDestinations.map((dest) => (
                        <TableRow key={dest.id}>
                          <TableCell>{dest.name}</TableCell>
                          <TableCell>{dest.country}</TableCell>
                          <TableCell>
                            <Badge variant="outline">{dest.category}</Badge>
                          </TableCell>
                          <TableCell>{dest.rating}</TableCell>
                          <TableCell>{dest.visits.toLocaleString()}</TableCell>
                          <TableCell>
                            <Badge variant={dest.status === "active" ? "default" : "secondary"}>
                              {dest.status}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              <Button size="sm" variant="outline">
                                <Edit className="w-4 h-4" />
                              </Button>
                              <Button size="sm" variant="outline">
                                <Trash2 className="w-4 h-4 text-red-600" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </Card>

        {/* API Integration Notes */}
        <Card className="p-6 mt-8 bg-blue-50 border-blue-200">
          <h3 className="text-gray-900 mb-2">Ready for Backend Integration</h3>
          <p className="text-gray-600 mb-2">
            This admin panel is prepared for API integration:
          </p>
          <ul className="list-disc list-inside text-gray-600 space-y-1">
            <li>GET /api/admin/users - Fetch all users</li>
            <li>GET /api/admin/destinations - Fetch all destinations</li>
            <li>PUT /api/admin/users/:id - Update user</li>
            <li>DELETE /api/admin/users/:id - Delete user</li>
            <li>PUT /api/admin/destinations/:id - Update destination</li>
            <li>DELETE /api/admin/destinations/:id - Delete destination</li>
          </ul>
        </Card>
      </div>
    </div>
  );
}
