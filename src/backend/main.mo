import Map "mo:core/Map";
import Nat "mo:core/Nat";
import Text "mo:core/Text";
import Order "mo:core/Order";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import Stripe "stripe/stripe";
import AccessControl "authorization/access-control";
import OutCall "http-outcalls/outcall";
import MixinAuthorization "authorization/MixinAuthorization";

actor {
  // Initialize the access control system
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // User profiles (required by authorization system)
  public type UserProfile = {
    name : Text;
  };

  let userProfiles = Map.empty<Principal, UserProfile>();

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Premium entitlements
  public type Usage = {
    remainingFreeUploads : Nat;
    hasPremium : Bool;
  };

  let premiumEntitlements = Map.empty<Text, Usage>();

  // Plan limits
  var defaultFreeUploads = 10;

  // Limit management
  module Usage {
    public func compare(a : Usage, b : Usage) : Order.Order {
      Nat.compare(a.remainingFreeUploads, b.remainingFreeUploads);
    };
  };

  public shared ({ caller }) func setDefaultFreeUploads(newLimit : Nat) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can modify default free upload limits");
    };
    defaultFreeUploads := newLimit;
  };

  // Entitlement management - public access (usage token-based, no user accounts)
  public query ({ caller }) func getUsage(usageToken : Text) : async Usage {
    switch (premiumEntitlements.get(usageToken)) {
      case (null) {
        { remainingFreeUploads = defaultFreeUploads; hasPremium = false };
      };
      case (?usage) { usage };
    };
  };

  public shared ({ caller }) func checkAndConsumeUpload(usageToken : Text) : async Bool {
    let usage = switch (premiumEntitlements.get(usageToken)) {
      case (null) { { remainingFreeUploads = defaultFreeUploads; hasPremium = false } };
      case (?found) { found };
    };

    if (usage.hasPremium or usage.remainingFreeUploads > 0) {
      let newRemaining = if (usage.hasPremium) { usage.remainingFreeUploads } else {
        usage.remainingFreeUploads - 1;
      };
      premiumEntitlements.add(usageToken, { remainingFreeUploads = newRemaining; hasPremium = usage.hasPremium });
      true;
    } else {
      false;
    };
  };

  // Stripe integration
  var stripeConfig : ?Stripe.StripeConfiguration = null;

  public query func isStripeConfigured() : async Bool {
    stripeConfig != null;
  };

  public shared ({ caller }) func setStripeConfiguration(config : Stripe.StripeConfiguration) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can configure Stripe settings");
    };
    stripeConfig := ?config;
  };

  public query ({ caller }) func transform(input : OutCall.TransformationInput) : async OutCall.TransformationOutput {
    OutCall.transform(input);
  };

  func getStripeConfig() : Stripe.StripeConfiguration {
    switch (stripeConfig) {
      case (null) { Runtime.trap("Stripe needs to be first configured") };
      case (?conf) { conf };
    };
  };

  public shared ({ caller }) func createCheckoutSession(items : [Stripe.ShoppingItem], successUrl : Text, cancelUrl : Text) : async Text {
    await Stripe.createCheckoutSession(getStripeConfig(), caller, items, successUrl, cancelUrl, transform);
  };

  public func getStripeSessionStatus(sessionId : Text) : async Stripe.StripeSessionStatus {
    await Stripe.getSessionStatus(getStripeConfig(), sessionId, transform);
  };

  public shared ({ caller }) func markPremium(usageToken : Text) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can manually grant premium access");
    };
    premiumEntitlements.add(usageToken, { remainingFreeUploads = 0; hasPremium = true });
  };
};
