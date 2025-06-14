import React from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Link } from 'react-router-dom';
import { 
  Building2, 
  Handshake, 
  Smartphone, 
  Briefcase, 
  Users,
  Search,
  FileText,
  CheckCircle,
  Megaphone
} from 'lucide-react';

const About = () => {
  const missionItems = [
    {
      icon: Building2,
      title: "Promote verified Halaal dining",
      description: "Ensuring authenticity and trust in every meal"
    },
    {
      icon: Handshake,
      title: "Support local and family-run restaurants",
      description: "Helping small businesses thrive in the digital age"
    },
    {
      icon: Smartphone,
      title: "Make discovery easy for users from all backgrounds",
      description: "Simple, inclusive platform for everyone"
    },
    {
      icon: Briefcase,
      title: "Help small businesses grow digitally",
      description: "Tools and visibility to expand your reach"
    },
    {
      icon: Users,
      title: "Empower reviewers and community voices",
      description: "Building a trusted community of food lovers"
    }
  ];

  const howItWorksSteps = [
    {
      icon: Search,
      title: "Find restaurants by location or cuisine",
      description: "Discover amazing Halaal food near you"
    },
    {
      icon: FileText,
      title: "Leave reviews & upload photos/videos",
      description: "Share your experiences with the community"
    },
    {
      icon: CheckCircle,
      title: "Verified by Halaal authorities",
      description: "Trust in every recommendation"
    },
    {
      icon: Megaphone,
      title: "Promote your restaurant and grow online",
      description: "Restaurant owners can boost their visibility"
    }
  ];

  const testimonials = [
    {
      quote: "Eat Halaal helped me discover places I never knew existed.",
      author: "Fatima K., Cape Town"
    },
    {
      quote: "We doubled foot traffic after getting listed and verified.",
      author: "Ahmed's Kitchen, Johannesburg"
    },
    {
      quote: "Finally, a platform that understands our needs as a Muslim family.",
      author: "Yusuf M., Durban"
    }
  ];

  return (
    <div className="min-h-screen">
      <Header />
      
      {/* Hero Section */}
      <section className="py-20 bg-gradient-to-br from-green-50 to-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
            Why We Built Eat Halaal
          </h1>
          <p className="text-xl text-gray-700 mb-8 max-w-3xl mx-auto">
            Helping South Africa's Halaal community find great food, with ease and dignity.
          </p>
          <div className="w-full max-w-2xl mx-auto h-64 bg-gray-200 rounded-lg flex items-center justify-center mb-8">
            <img 
              src="https://images.unsplash.com/photo-1466442929976-97f336a657be?w=800&h=400&fit=crop" 
              alt="Community dining together"
              className="w-full h-full object-cover rounded-lg"
            />
          </div>
        </div>
      </section>

      {/* Founder's Story */}
      <section className="py-16 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-8 text-center">Our Story</h2>
          <Card className="border-0 shadow-lg">
            <CardContent className="p-8 md:p-12">
              <div className="prose prose-lg max-w-none">
                <p className="text-gray-700 leading-relaxed mb-6">
                  I built Eat Halaal out of love and frustration. It was difficult finding Halaal restaurants 
                  that accommodated my partner's dietary needs—especially when we traveled or wanted to try 
                  something new. Catering for events was even harder.
                </p>
                <p className="text-gray-700 leading-relaxed mb-6">
                  I realized there needed to be a better way—something inclusive, user-friendly, and verified. 
                  So, I created Eat Halaal.
                </p>
                <p className="text-gray-700 leading-relaxed">
                  This platform brings transparency, convenience, and visibility to the Halaal food space. 
                  We believe every Muslim should have confidence in their dining choices and easy access 
                  to quality Halaal cuisine.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Mission */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-12 text-center">What We Stand For</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {missionItems.map((item, index) => (
              <Card key={index} className="hover-lift">
                <CardContent className="p-6 text-center">
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <item.icon className="h-8 w-8 text-green-600" />
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-2">{item.title}</h3>
                  <p className="text-gray-600 text-sm">{item.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-12 text-center">How It Works</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {howItWorksSteps.map((step, index) => (
              <div key={index} className="text-center">
                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <step.icon className="h-8 w-8 text-blue-600" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">{step.title}</h3>
                <p className="text-gray-600 text-sm">{step.description}</p>
              </div>
            ))}
          </div>
          <div className="text-center mt-8">
            <Button variant="outline" asChild>
              <Link to="/restaurants">See How It Works</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Built for South Africa */}
      <section className="py-16 bg-green-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-8 text-center">Proudly South African</h2>
          <Card className="border-0 shadow-lg">
            <CardContent className="p-8 md:p-12 text-center">
              <div className="w-full max-w-xl mx-auto h-48 bg-gray-200 rounded-lg flex items-center justify-center mb-6">
                <img 
                  src="https://images.unsplash.com/photo-1493962853295-0fd70327578a?w=600&h=300&fit=crop" 
                  alt="South African landscape"
                  className="w-full h-full object-cover rounded-lg"
                />
              </div>
              <p className="text-gray-700 leading-relaxed mb-6">
                Eat Halaal focuses on the South African market first, tailored for our unique needs:
              </p>
              <div className="grid md:grid-cols-3 gap-6 text-left">
                <div>
                  <h4 className="font-semibold text-gray-900 mb-2">Regional Cuisines</h4>
                  <p className="text-sm text-gray-600">From Cape Malay to Indian, celebrating our diversity</p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900 mb-2">All Cities & Towns</h4>
                  <p className="text-sm text-gray-600">From major cities to small towns across SA</p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900 mb-2">Local Verification</h4>
                  <p className="text-sm text-gray-600">Verified by SANHA, Halaal Foundation & other local authorities</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Join the Movement */}
      <section className="py-16 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-8">Be Part of the Eat Halaal Family</h2>
          <p className="text-lg text-gray-600 mb-8">
            Join our growing community of food lovers, restaurant owners, and reviewers
          </p>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Button asChild className="bg-green-600 hover:bg-green-700">
              <Link to="/add-restaurant">Add a Restaurant</Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/auth">Become a Reviewer</Link>
            </Button>
            <Button asChild variant="outline">
              <a href="#" target="_blank">Follow Us on TikTok</a>
            </Button>
            <Button asChild className="bg-blue-600 hover:bg-blue-700">
              <Link to="/claim-restaurant-search">List Your Business</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-12 text-center">What Our Community Says</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <Card key={index} className="hover-lift">
                <CardContent className="p-6">
                  <blockquote className="text-gray-700 mb-4">
                    "{testimonial.quote}"
                  </blockquote>
                  <cite className="text-sm text-gray-500 font-medium">
                    — {testimonial.author}
                  </cite>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default About;
