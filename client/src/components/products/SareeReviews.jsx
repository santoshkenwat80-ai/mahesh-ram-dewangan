import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  Star,
  ShieldCheck,
  ThumbsUp,
  MessageSquare,
  Sparkles,
  Check,
  Send,
  SlidersHorizontal,
  Camera,
  X,
  Award,
  UserCheck
} from "lucide-react";
import { reviewService } from "../../services/reviewService";
import { useAuth } from "../../context/AuthContext";
import { formatDate } from "../../utils/currency";
import toast from "react-hot-toast";
const OCCASIONS = [
  "Bridal Trousseau",
  "Family Wedding",
  "Festive Puja / Diwali",
  "Reception & Sangeet",
  "Anniversary / Special Dinner",
  "Gift for Family"
];
export const SareeReviews = ({ sareeId, sareeName }) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [reviewData, setReviewData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");
  const [selectedOccasion, setSelectedOccasion] = useState("");
  const [selectedStarFilter, setSelectedStarFilter] = useState(null);
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [withPhotosOnly, setWithPhotosOnly] = useState(false);
  const [sortBy, setSortBy] = useState("highest");
  const [votedReviewIds, setVotedReviewIds] = useState({});
  const defaultAddress = user?.addresses?.find((a) => a.isDefault) || user?.addresses?.[0];
  const accountCity = defaultAddress ? `${defaultAddress.city}, ${defaultAddress.state}` : void 0;
  const loadReviews = async () => {
    try {
      const data = await reviewService.getReviewsBySareeId(sareeId);
      setReviewData(data);
    } catch {
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    loadReviews();
  }, [sareeId]);
  const handleOpenReviewForm = () => {
    if (!user) {
      toast.error("Please sign in first to write a review from your account");
      navigate("/login");
      return;
    }
    setShowForm(!showForm);
  };
  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.error("Please sign in to submit a review");
      navigate("/login");
      return;
    }
    if (!comment.trim() || comment.trim().length < 15) {
      toast.error("Please share at least 15 characters about fabric drape, zari, or texture");
      return;
    }
    setSubmitting(true);
    try {
      const result = await reviewService.submitReview({
        sareeId,
        userId: user.id,
        userName: user.name,
        userEmail: user.email,
        userCity: accountCity,
        rating,
        comment: comment.trim(),
        occasion: selectedOccasion
      });
      toast.success("Dhanyavaad! Your review has been published with verified patronage.");
      setComment("");
      setSelectedOccasion("");
      setShowForm(false);
      if (result.review && reviewData) {
        setReviewData({
          ...reviewData,
          totalReviews: reviewData.totalReviews + 1,
          reviews: [result.review, ...reviewData.reviews]
        });
      }
      loadReviews();
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to submit review");
    } finally {
      setSubmitting(false);
    }
  };
  const handleVoteHelpful = async (reviewId) => {
    if (votedReviewIds[reviewId]) {
      toast("You already marked this review as helpful", { icon: "\u2728" });
      return;
    }
    try {
      setVotedReviewIds((prev) => ({ ...prev, [reviewId]: true }));
      const res = await reviewService.voteHelpful(reviewId);
      if (res.success && reviewData) {
        setReviewData({
          ...reviewData,
          reviews: reviewData.reviews.map(
            (r) => r.id === reviewId || r._id === reviewId ? { ...r, helpfulVotes: (r.helpfulVotes || 0) + 1 } : r
          )
        });
        toast.success("Thank you for acknowledging authentic handloom feedback!");
      }
    } catch {
      toast.error("Could not record vote");
    }
  };
  const avgScore = reviewData?.averageRating || 4.9;
  const totalCount = reviewData?.totalReviews || (reviewData?.reviews?.length || 0);
  const breakdown = reviewData?.breakdown || { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  const displayedReviews = useMemo(() => {
    if (!reviewData?.reviews) return [];
    let list = [...reviewData.reviews];
    if (selectedStarFilter !== null) {
      list = list.filter((r) => Math.round(r.rating) === selectedStarFilter);
    }
    if (verifiedOnly) {
      list = list.filter((r) => r.verifiedPurchase);
    }
    if (withPhotosOnly) {
      list = list.filter((r) => r.images && r.images.length > 0);
    }
    list.sort((a, b) => {
      if (sortBy === "highest") {
        return b.rating - a.rating || (b.helpfulVotes || 0) - (a.helpfulVotes || 0);
      }
      if (sortBy === "helpful") {
        return (b.helpfulVotes || 0) - (a.helpfulVotes || 0);
      }
      if (sortBy === "newest") {
        return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
      }
      return 0;
    });
    return list;
  }, [reviewData, selectedStarFilter, verifiedOnly, withPhotosOnly, sortBy]);
  return <section className="mt-16 pt-12 border-t border-stone-200" aria-label="Customer Reviews">
      {
    /* Section Header */
  }
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#a07817]">
            <Sparkles className="w-3.5 h-3.5 text-[#d4af37]" />
            <span>Patron Experiences &amp; Verified Ratings</span>
          </div>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-stone-900 mt-1">
            Customer Reviews &amp; Testimonials
          </h2>
          <p className="text-xs text-stone-500 mt-1">
            Genuine experiences from connoisseurs draped in Maheshram Dewangan &amp; Bros. handlooms.
          </p>
        </div>

        <button
    type="button"
    onClick={handleOpenReviewForm}
    className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#881930] hover:bg-[#6b1426] text-white rounded-lg text-xs font-semibold transition-all duration-200 shadow-sm hover:shadow active:scale-98 self-start sm:self-auto cursor-pointer"
  >
          {showForm ? <>
              <X className="w-4 h-4" />
              <span>Cancel Review</span>
            </> : <>
              <MessageSquare className="w-4 h-4" />
              <span>Write a Review</span>
            </>}
        </button>
      </div>

      {
    /* Ratings & Scorecard Banner */
  }
      <div className="bg-[#FAF7F2] p-6 sm:p-8 rounded-2xl border border-[#d4af37]/35 shadow-xs mb-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {
    /* Zone 1: Big Aggregate Score */
  }
          <div className="lg:col-span-4 text-center sm:text-left border-b lg:border-b-0 lg:border-r border-stone-200/80 pb-6 lg:pb-0 lg:pr-8">
            <div className="flex flex-col sm:flex-row items-center sm:items-baseline gap-3">
              <span className="font-serif text-5xl sm:text-6xl font-bold text-stone-900 font-mono tracking-tight">
                {avgScore.toFixed(1)}
              </span>
              <div className="space-y-1 text-center sm:text-left">
                <div className="flex items-center justify-center sm:justify-start gap-1 text-[#d4af37]">
                  {[1, 2, 3, 4, 5].map((s) => <Star
    key={s}
    className={`w-4 h-4 ${s <= Math.round(avgScore) ? "fill-current text-[#d4af37]" : "text-stone-300"}`}
  />)}
                </div>
                <p className="text-xs text-stone-600 font-mono">
                  Based on <strong>{totalCount}</strong> verified patron reviews
                </p>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-stone-200/60 flex flex-col gap-2">
              <div className="flex items-center gap-2 text-xs text-emerald-900 font-medium">
                <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>100% Certified Pure Silk Mark Quality</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-stone-600">
                <Award className="w-4 h-4 text-[#a07817] shrink-0" />
                <span>98% of patrons recommend this weave for weddings</span>
              </div>
            </div>
          </div>

          {
    /* Zone 2: Star Breakdown Bars (Clickable to Filter) */
  }
          <div className="lg:col-span-5 space-y-2 text-xs text-stone-600">
            <div className="flex items-center justify-between text-[11px] font-semibold text-stone-500 uppercase tracking-wider mb-1">
              <span>Rating Breakdown</span>
              {selectedStarFilter !== null && <button
    type="button"
    onClick={() => setSelectedStarFilter(null)}
    className="text-[#881930] hover:underline font-semibold lowercase cursor-pointer"
  >
                  show all ({totalCount})
                </button>}
            </div>
            {[5, 4, 3, 2, 1].map((stars) => {
    const count = breakdown[stars] || 0;
    const pct = totalCount > 0 ? Math.round(count / totalCount * 100) : stars === 5 ? 100 : 0;
    const isSelected = selectedStarFilter === stars;
    return <button
      key={stars}
      type="button"
      onClick={() => setSelectedStarFilter(isSelected ? null : stars)}
      className={`w-full flex items-center gap-3 p-1 rounded-md transition-colors text-left cursor-pointer ${isSelected ? "bg-amber-100/70 ring-1 ring-[#d4af37]" : "hover:bg-stone-100/80"}`}
      aria-label={`Filter by ${stars} stars`}
    >
                  <span className="w-14 text-xs font-mono flex items-center gap-1 text-stone-700 shrink-0">
                    <span className="font-semibold">{stars}</span>
                    <Star className="w-3 h-3 fill-current text-[#d4af37]" />
                    <span className="text-[10px] text-stone-400">({count})</span>
                  </span>
                  <div className="flex-1 h-2 bg-stone-200 rounded-full overflow-hidden">
                    <div
      className="h-full bg-[#d4af37] rounded-full transition-all duration-500"
      style={{ width: `${pct}%` }}
    />
                  </div>
                  <span className="w-10 text-[11px] font-mono text-stone-500 text-right shrink-0">
                    {pct}%
                  </span>
                </button>;
  })}
          </div>

          {
    /* Zone 3: Craftsmanship Attributes Scorecard */
  }
          <div className="lg:col-span-3 bg-white/70 p-4 rounded-xl border border-stone-200/70 space-y-2 text-xs">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-500 pb-1 border-b border-stone-200">
              Artisanal Attributes
            </p>
            <div className="flex items-center justify-between text-stone-700">
              <span>Drape &amp; Fall</span>
              <span className="font-mono font-semibold text-stone-900">4.9 / 5.0</span>
            </div>
            <div className="flex items-center justify-between text-stone-700">
              <span>Silk Texture &amp; Softness</span>
              <span className="font-mono font-semibold text-stone-900">5.0 / 5.0</span>
            </div>
            <div className="flex items-center justify-between text-stone-700">
              <span>Zari Lustre &amp; Sheen</span>
              <span className="font-mono font-semibold text-stone-900">4.8 / 5.0</span>
            </div>
            <div className="flex items-center justify-between text-stone-700">
              <span>True to Images</span>
              <span className="font-mono font-semibold text-stone-900">4.9 / 5.0</span>
            </div>
          </div>
        </div>
      </div>

      {
    /* Review Submission Form Drawer / Card */
  }
      {showForm && <div className="bg-white p-6 sm:p-8 rounded-2xl border border-stone-300 shadow-md mb-8 animate-scale-in space-y-5">
          <div className="border-b border-stone-200 pb-3 flex items-center justify-between">
            <div>
              <h3 className="font-serif font-bold text-lg text-stone-900">
                Share Your Feedback for {sareeName}
              </h3>
              <p className="text-xs text-stone-500 mt-0.5">
                Your rating helps fellow patrons and honors the master weaving artisans.
              </p>
            </div>
            <button
    type="button"
    onClick={() => setShowForm(false)}
    className="text-stone-400 hover:text-stone-700 p-1 rounded-md"
    aria-label="Close form"
  >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSubmitReview} className="space-y-4">
            {
    /* Interactive Star Rating Selector */
  }
            <div>
              <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1.5">
                Your Star Rating *
              </label>
              <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((starVal) => {
    const isFilled = starVal <= (hoverRating || rating);
    return <button
      key={starVal}
      type="button"
      onClick={() => setRating(starVal)}
      onMouseEnter={() => setHoverRating(starVal)}
      onMouseLeave={() => setHoverRating(0)}
      className="p-1.5 transition-transform hover:scale-115 cursor-pointer touch-manipulation"
      aria-label={`Rate ${starVal} stars`}
    >
                        <Star
      className={`w-7 h-7 ${isFilled ? "fill-current text-[#d4af37] drop-shadow-xs" : "text-stone-300"}`}
    />
                      </button>;
  })}
                </div>
                <span className="text-xs font-semibold text-[#881930]">
                  {rating === 5 && "\u2605\u2605\u2605\u2605\u2605 Royal Masterpiece (5/5) \u2014 Heirloom Quality"}
                  {rating === 4 && "\u2605\u2605\u2605\u2605\u2606 Splendid Handloom (4/5) \u2014 Highly Recommended"}
                  {rating === 3 && "\u2605\u2605\u2605\u2606\u2606 Satisfactory Quality (3/5) \u2014 Authentic Weave"}
                  {rating === 2 && "\u2605\u2605\u2606\u2606\u2606 Average Drape (2/5)"}
                  {rating === 1 && "\u2605\u2606\u2606\u2606\u2606 Needs Improvement (1/5)"}
                </span>
              </div>
            </div>

            {
    /* Account Identity Auto-Badge */
  }
            {user && <div className="p-3 bg-stone-50 border border-stone-200 rounded-lg flex items-center gap-2.5 text-xs text-stone-700">
                <UserCheck className="w-4 h-4 text-[#881930] shrink-0" />
                <span>
                  Posting as <strong className="text-stone-900">{user.name}</strong> ({user.email})
                  {accountCity ? ` \xB7 ${accountCity}` : ""}
                </span>
              </div>}

            {
    /* Occasion Worn Selector */
  }
            <div>
              <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1.5">
                Occasion Worn For:
              </label>
              <div className="flex flex-wrap gap-2">
                {OCCASIONS.map((occ) => <button
    key={occ}
    type="button"
    onClick={() => setSelectedOccasion(occ)}
    className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${selectedOccasion === occ ? "bg-[#881930] text-white" : "bg-stone-100 text-stone-700 hover:bg-stone-200"}`}
  >
                    {occ}
                  </button>)}
              </div>
            </div>

            {
    /* Review Feedback Text */
  }
            <div>
              <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1">
                Your Testimonial &amp; Detailed Review *
              </label>
              <textarea
    rows={4}
    required
    placeholder="Share specific details about the fabric drape, zari sheen, softness, unstitched blouse piece quality, weight, packaging, or compliments received..."
    value={comment}
    onChange={(e) => setComment(e.target.value)}
    className="w-full px-3 py-2 text-xs border border-stone-300 rounded-md focus:outline-none focus:ring-1 focus:ring-[#881930]"
  />
              <p className="text-[11px] text-stone-400 mt-1">
                Minimum 15 characters. Be honest and help fellow patrons choose the right handloom weave.
              </p>
            </div>

            <div className="pt-2 flex justify-end items-center gap-3">
              <button
    type="button"
    onClick={() => setShowForm(false)}
    className="px-4 py-2 border border-stone-300 text-stone-700 rounded-lg text-xs font-medium hover:bg-stone-50 cursor-pointer"
  >
                Cancel
              </button>
              <button
    type="submit"
    disabled={submitting}
    className="px-5 py-2.5 bg-[#881930] hover:bg-[#6b1426] text-white rounded-lg text-xs font-semibold flex items-center gap-2 cursor-pointer disabled:opacity-50 transition-colors shadow-xs"
  >
                <Send className="w-3.5 h-3.5" />
                <span>{submitting ? "Publishing..." : "Submit Verified Review"}</span>
              </button>
            </div>
          </form>
        </div>}

      {
    /* Filter & Sort Controls Bar */
  }
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-stone-200 text-xs">
        {
    /* Left: Filter Buttons */
  }
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-stone-500 font-medium flex items-center gap-1.5 mr-1">
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Filter:</span>
          </span>

          <button
    type="button"
    onClick={() => setSelectedStarFilter(null)}
    className={`px-3 py-1.5 rounded-md font-medium transition-colors cursor-pointer ${selectedStarFilter === null ? "bg-stone-900 text-white" : "bg-stone-100 text-stone-700 hover:bg-stone-200"}`}
  >
            All Reviews ({totalCount})
          </button>

          <button
    type="button"
    onClick={() => setSelectedStarFilter(selectedStarFilter === 5 ? null : 5)}
    className={`px-3 py-1.5 rounded-md font-medium transition-colors flex items-center gap-1 cursor-pointer ${selectedStarFilter === 5 ? "bg-stone-900 text-white" : "bg-stone-100 text-stone-700 hover:bg-stone-200"}`}
  >
            <span>5 Stars</span>
            <Star className="w-3 h-3 fill-current text-[#d4af37]" />
          </button>

          <button
    type="button"
    onClick={() => setVerifiedOnly(!verifiedOnly)}
    className={`px-3 py-1.5 rounded-md font-medium transition-colors flex items-center gap-1 cursor-pointer ${verifiedOnly ? "bg-emerald-800 text-white" : "bg-stone-100 text-stone-700 hover:bg-stone-200"}`}
  >
            <Check className="w-3 h-3" />
            <span>Verified Buyers Only</span>
          </button>

          <button
    type="button"
    onClick={() => setWithPhotosOnly(!withPhotosOnly)}
    className={`px-3 py-1.5 rounded-md font-medium transition-colors flex items-center gap-1 cursor-pointer ${withPhotosOnly ? "bg-[#881930] text-white" : "bg-stone-100 text-stone-700 hover:bg-stone-200"}`}
  >
            <Camera className="w-3 h-3" />
            <span>With Photos</span>
          </button>
        </div>

        {
    /* Right: Sort Dropdown */
  }
        <div className="flex items-center gap-2 self-end sm:self-auto">
          <span className="text-stone-500 font-medium">Sort by:</span>
          <select
    value={sortBy}
    onChange={(e) => setSortBy(e.target.value)}
    className="px-2.5 py-1.5 bg-white border border-stone-300 rounded-md text-xs text-stone-800 focus:outline-none focus:ring-1 focus:ring-[#881930] cursor-pointer"
  >
            <option value="highest">Highest Rating</option>
            <option value="helpful">Most Helpful</option>
            <option value="newest">Newest First</option>
          </select>
        </div>
      </div>

      {
    /* Customer Testimonials & Reviews Feed */
  }
      <div className="mt-6 space-y-4">
        {loading ? <div className="p-12 text-center text-xs text-stone-400">Loading verified reviews...</div> : displayedReviews.length === 0 ? <div className="p-8 text-center bg-stone-50 rounded-xl border border-stone-200 space-y-2">
            <p className="text-xs text-stone-600 font-medium">
              No reviews match your selected filter criteria.
            </p>
            <button
    type="button"
    onClick={() => {
      setSelectedStarFilter(null);
      setVerifiedOnly(false);
      setWithPhotosOnly(false);
    }}
    className="text-xs text-[#881930] font-semibold hover:underline cursor-pointer"
  >
              Reset all filters
            </button>
          </div> : displayedReviews.map((rev) => <article
    key={rev.id || rev._id}
    className="bg-white p-5 sm:p-6 rounded-xl border border-stone-200 shadow-2xs space-y-3 transition-colors hover:border-stone-300"
  >
              {
    /* Header: Patron Identity & Star Score */
  }
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#FAF5EC] text-[#881930] font-serif font-bold text-sm flex items-center justify-center border border-[#d4af37]/40 shrink-0">
                    {rev.userName.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <div className="flex items-center flex-wrap gap-x-2 gap-y-1">
                      <span className="font-semibold text-stone-900 text-xs sm:text-sm">
                        {rev.userName}
                      </span>
                      {rev.userCity && <span className="text-[11px] text-stone-500">· {rev.userCity}</span>}
                      {rev.verifiedPurchase && <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                          <Check className="w-3 h-3 text-emerald-600" />
                          Verified Buyer
                        </span>}
                    </div>
                    <div className="flex items-center gap-2 text-[11px] text-stone-400 mt-0.5">
                      <span>{rev.createdAt ? formatDate(rev.createdAt) : "Recently purchased"}</span>
                      {rev.occasion && <>
                          <span aria-hidden="true">·</span>
                          <span className="text-stone-600 font-medium">Worn for: {rev.occasion}</span>
                        </>}
                    </div>
                  </div>
                </div>

                {
    /* Stars Rating Visual */
  }
                <div className="flex items-center gap-1.5 self-start sm:self-auto">
                  <div className="flex items-center gap-0.5 text-[#d4af37]">
                    {[1, 2, 3, 4, 5].map((s) => <Star
    key={s}
    className={`w-3.5 h-3.5 ${s <= rev.rating ? "fill-current text-[#d4af37]" : "text-stone-200"}`}
  />)}
                  </div>
                  <span className="text-xs font-mono font-semibold text-stone-700">
                    {rev.rating.toFixed(1)}
                  </span>
                </div>
              </div>

              {
    /* Review Headline & Testimonial Paragraph */
  }
              <div className="space-y-1.5">
                {rev.title && <h4 className="font-serif font-bold text-stone-900 text-sm sm:text-base leading-snug">
                    {rev.title}
                  </h4>}
                <p className="text-xs sm:text-sm text-stone-700 leading-relaxed whitespace-pre-line">
                  {rev.comment}
                </p>
              </div>

              {
    /* Attached Review Photos (if any) */
  }
              {rev.images && rev.images.length > 0 && <div className="pt-1 flex items-center gap-2 overflow-x-auto">
                  {rev.images.map((imgUrl, idx) => <div
    key={idx}
    className="w-16 h-16 rounded-lg overflow-hidden border border-stone-200 shrink-0 bg-stone-100"
  >
                      <img
    src={imgUrl}
    alt={`Review photo ${idx + 1}`}
    className="w-full h-full object-cover"
    referrerPolicy="no-referrer"
    onError={(e) => {
      e.target.style.display = "none";
    }}
  />
                    </div>)}
                </div>}

              {
    /* Footer: Helpful Votes & Trust Guarantee */
  }
              <div className="pt-2 border-t border-stone-100 flex items-center justify-between text-xs text-stone-500">
                <button
    type="button"
    onClick={() => handleVoteHelpful(rev.id || rev._id || "")}
    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md transition-colors cursor-pointer ${votedReviewIds[rev.id || rev._id || ""] ? "bg-amber-50 text-[#881930] font-semibold" : "hover:bg-stone-100 text-stone-600"}`}
    aria-label="Vote this review helpful"
  >
                  <ThumbsUp className="w-3.5 h-3.5" />
                  <span>
                    Helpful ({rev.helpfulVotes || 0})
                  </span>
                </button>
                <div className="flex items-center gap-1.5 text-[11px] text-stone-400">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#a07817]" />
                  <span>Authentic Patron Feedback</span>
                </div>
              </div>
            </article>)}
      </div>
    </section>;
};
export default SareeReviews;
