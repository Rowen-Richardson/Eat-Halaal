
import React from 'react';
import { Button } from '@/components/ui/button';
import { PlusCircle, Users, Star } from 'lucide-react';

const CTASection = () => {
  return (
    <section className="py-20 px-4 bg-gradient-to-br from-primary/5 to-secondary/5">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            Join the Eat Halaal Community
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Whether you're discovering new flavors or sharing your favorites, 
            there's a place for you in our growing community.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Add Restaurant */}
          <div className="text-center p-8 bg-white rounded-2xl shadow-sm hover-lift">
            <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
              <PlusCircle className="h-8 w-8 text-primary" />
            </div>
            <h3 className="text-xl font-semibold mb-4">Add Your Restaurant</h3>
            <p className="text-muted-foreground mb-6">
              Own a Halaal restaurant? Get verified and connect with hungry customers across South Africa.
            </p>
            <Button className="gradient-halaal text-white">
              Add Restaurant
            </Button>
          </div>

          {/* Become Reviewer */}
          <div className="text-center p-8 bg-white rounded-2xl shadow-sm hover-lift">
            <div className="w-16 h-16 bg-secondary/10 rounded-full flex items-center justify-center mx-auto mb-6">
              <Star className="h-8 w-8 text-secondary" />
            </div>
            <h3 className="text-xl font-semibold mb-4">Become a Reviewer</h3>
            <p className="text-muted-foreground mb-6">
              Share your dining experiences and help others discover amazing Halaal food. Level up from Foodie to Food Critic!
            </p>
            <Button variant="outline" className="border-secondary text-secondary hover:bg-secondary hover:text-white">
              Start Reviewing
            </Button>
          </div>

          {/* Join Community */}
          <div className="text-center p-8 bg-white rounded-2xl shadow-sm hover-lift">
            <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
              <Users className="h-8 w-8 text-primary" />
            </div>
            <h3 className="text-xl font-semibold mb-4">Join the Community</h3>
            <p className="text-muted-foreground mb-6">
              Connect with fellow food lovers, bookmark favorites, and never miss out on great Halaal dining again.
            </p>
            <Button variant="outline">
              Sign Up Free
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CTASection;
