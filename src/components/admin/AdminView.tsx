
import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import {
  ArrowUpRight,
  BadgeCheck,
  Check,
  ChevronRight,
  CircleHelp,
  ImagePlus,
  Package,
  ShieldCheck,
  ShoppingBag,
  Users,
  Wallet,
  X,
} from 'lucide-react';

type AdminViewProps = {
  productCount: number;
  orders: number;
};

type ArtistApplication = {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  specialty: string | null;
  bio: string | null;
  portfolio_url: string | null;
  status: string;
  submitted_at: string;
};

export default function AdminView({
  productCount,
  orders,
}: AdminViewProps) {
  const [applications, setApplications] = useState<ArtistApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedApplication, setSelectedApplication] =
    useState<ArtistApplication | null>(null);

  useEffect(() => {
    fetchApplications();
  }, []);

  async function fetchApplications() {
    setLoading(true);
    setError('');

    const { data, error } = await supabase
      .from('artist_applications')
      .select('*')
      .order('submitted_at', { ascending: false });

    if (error) {
      setError(error.message);
    } else {
      setApplications((data || []) as ArtistApplication[]);
    }

    setLoading(false);
  }

  const pendingCount = applications.filter(
    (application) => application.status === 'pending'
  ).length;

  return (
    <div className="dashboard-page">
      <div className="container page-container">
        <div className="dashboard-topline">
          <div>
            <div className="eyebrow">UNICRAFT / PLATFORM OVERVIEW</div>
            <h1>Marketplace <em>at a glance.</em></h1>
            <p>Manage the community, listings and customer experience.</p>
          </div>

          <span className="admin-mode-pill">
            <ShieldCheck size={15} /> Admin preview
          </span>
        </div>

        <div className="demo-notice">
          <CircleHelp size={16} />
          <span>
            <b>Demo admin dashboard</b> — Marketplace metrics are illustrative.
            Artist applications below are loaded from Supabase.
          </span>
        </div>

        <div className="dashboard-stats">
          <div>
            <span className="stat-icon"><Users size={19} /></span>
            <small>Registered creators</small>
            <b>126</b>
            <em>Sample data</em>
          </div>

          <div>
            <span className="stat-icon"><Package size={19} /></span>
            <small>Product listings</small>
            <b>{productCount + 118}</b>
            <em>Sample data</em>
          </div>

          <div>
            <span className="stat-icon"><ShoppingBag size={19} /></span>
            <small>Total orders</small>
            <b>{orders + 204}</b>
            <em>Sample data</em>
          </div>

          <div>
            <span className="stat-icon"><Wallet size={19} /></span>
            <small>Pending applications</small>
            <b>{loading ? '...' : pendingCount}</b>
            <em>From Supabase</em>
          </div>
        </div>

        <section className="dashboard-panel" style={{ marginBottom: 24 }}>
          <div className="panel-heading">
            <div>
              <h2>Artist applications</h2>
              <p>Review people who want to collaborate with UniCraft.</p>
            </div>

            <button
              className="button button-plain"
              onClick={fetchApplications}
              disabled={loading}
            >
              {loading ? 'Loading...' : 'Refresh'}
            </button>
          </div>

          {loading && <p>Loading applications...</p>}

          {error && (
            <p style={{ color: '#b42318' }}>
              Could not load applications: {error}
            </p>
          )}

          {!loading && !error && applications.length === 0 && (
            <p>No artist applications have been submitted yet.</p>
          )}

          {!loading && !error && applications.map((application) => (
            <div
              className="moderation-row"
              key={application.id}
              style={{ cursor: 'pointer' }}
              onClick={() => setSelectedApplication(application)}
            >
              <div className="moderation-thumb">
                <Users size={17} />
              </div>

              <div style={{ flex: 1 }}>
                <b>{application.full_name}</b>
                <small>
                  {application.specialty || 'Specialty not provided'}
                  {' · '}
                  {application.email}
                </small>
              </div>

              <span className="pending-count">
                {application.status}
              </span>

              <ChevronRight size={17} />
            </div>
          ))}
        </section>

        <div className="dashboard-grid admin-grid">
          <section className="dashboard-panel">
            <div className="panel-heading">
              <div>
                <h2>Listing moderation</h2>
                <p>Demo product moderation data.</p>
              </div>
              <span className="pending-count">Demo only</span>
            </div>

            {[
              ['Hand-painted ceramic mug', 'Clay & Co.'],
              ['Natural jute table mat', 'Noksha by Rupa'],
              ['Pressed flower bookmark', 'Paperfolk Studio'],
            ].map((item, index) => (
              <div className="moderation-row" key={item[0]}>
                <div className="moderation-thumb">
                  <ImagePlus size={17} />
                </div>

                <div style={{ flex: 1 }}>
                  <b>{item[0]}</b>
                  <small>{item[1]} · Demo listing</small>
                </div>

                <span className="pending-count">Sample</span>
              </div>
            ))}
          </section>

          <section className="dashboard-panel">
            <div className="panel-heading">
              <div>
                <h2>Platform checklist</h2>
                <p>Operational areas to keep an eye on.</p>
              </div>
            </div>

            {[
              ['Artist applications', `${pendingCount} pending applications`],
              ['Customer support', '5 open conversations'],
              ['Delivery monitoring', '8 orders in transit'],
              ['Offline events', 'Next pop-up: to be planned'],
            ].map((item) => (
              <div className="checklist-row" key={item[0]}>
                <span className="checklist-check">
                  <Check size={13} />
                </span>

                <div>
                  <b>{item[0]}</b>
                  <small>{item[1]}</small>
                </div>

                <ChevronRight size={16} />
              </div>
            ))}
          </section>
        </div>
      </div>

      {selectedApplication && (
        <div
          className="modal-backdrop"
          onClick={() => setSelectedApplication(null)}
        >
          <div
            className="modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="panel-heading">
              <div>
                <div className="eyebrow">ARTIST APPLICATION</div>
                <h2>{selectedApplication.full_name}</h2>
              </div>

              <button
                className="icon-button"
                onClick={() => setSelectedApplication(null)}
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>

            <p><b>Email:</b> {selectedApplication.email}</p>
            <p><b>Phone:</b> {selectedApplication.phone || 'Not provided'}</p>
            <p>
              <b>Specialty:</b>{' '}
              {selectedApplication.specialty || 'Not provided'}
            </p>
            <p>
              <b>About the artist:</b>{' '}
              {selectedApplication.bio || 'Not provided'}
            </p>
            <p>
              <b>Portfolio:</b>{' '}
              {selectedApplication.portfolio_url ? (
                <a
                  href={selectedApplication.portfolio_url}
                  target="_blank"
                  rel="noreferrer"
                >
                  View portfolio <ArrowUpRight size={14} />
                </a>
              ) : 'Not provided'}
            </p>
            <p><b>Status:</b> {selectedApplication.status}</p>
            <p>
              <b>Submitted:</b>{' '}
              {new Date(selectedApplication.submitted_at).toLocaleString()}
            </p>

            <button
              className="button button-dark"
              onClick={() => setSelectedApplication(null)}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
