import React, { useState, useEffect, useRef } from 'react';
import { Ico } from './AccountShared';
import { useHeaderFooter } from '../../../context/HeaderFooterContext';

export default function AccountHeader({
  user: propUser,
  wishCount: propWishCount,
  cartCount: propCartCount,
  active = 'account',
  onNavigate,
  onToast,
  onLogout,
}) {
  const {
    cartCount: ctxCartCount,
    wishlistCount: ctxWishlistCount,
    userName,
    user: ctxUser,
    logout: ctxLogout,
  } = useHeaderFooter();

  const wishCount = propWishCount !== undefined ? propWishCount : ctxWishlistCount;
  const cartCount = propCartCount !== undefined ? propCartCount : ctxCartCount;
  const user = propUser || ctxUser || (userName ? { first: userName } : null);

  const [open, setOpen] = useState(false);
  const [acctOpen, setAcctOpen] = useState(false);
  const acctRef = useRef(null);

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') {
        setOpen(false);
        setAcctOpen(false);
      }
    };
    const handleClickOutside = (e) => {
      if (acctRef.current && !acctRef.current.contains(e.target)) {
        setAcctOpen(false);
      }
    };

    window.addEventListener('keydown', handleKey);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const goTo = (path) => () => {
    setOpen(false);
    setAcctOpen(false);
    if (onNavigate) {
      onNavigate(path);
    } else {
      window.location.href = path;
    }
  };

  const displayName = user?.first || 'Sujithgopi';
  const initials = (user?.first?.[0] || 'S').toUpperCase();

  return (
    <>
      <header className="sx-header">
        <div className="sx-wrap sx-header__row">
          {/* Left: Menu toggle + Logo */}
          <div className="sx-header__left">
            {/* Mobile menu toggle button hidden */}

            <button type="button" className="sx-logo" onClick={goTo('/home')}>
              amihive<i className="sx-logo__dot" />
            </button>
          </div>

          {/* Right: Actions */}
          <div className="sx-header__actions">
            {/* Search Icon */}
            <button
              type="button"
              className="sx-iconbtn"
              aria-label="Search"
              onClick={goTo('/products')}
            >
              <Ico name="search" size={19} />
            </button>

            {/* Wishlist Button with Badge */}
            <button
              type="button"
              className="sx-labelbtn"
              aria-label={`Wishlist, ${wishCount} saved`}
              onClick={goTo('/profile?tab=wishlist')}
            >
              <Ico name="heart" size={18} />
              <span className="sx-labelbtn__text">Wishlist</span>
              <span className="sx-labelbtn__badge">{wishCount}</span>
            </button>

            {/* Cart Button with Badge */}
            <button
              type="button"
              className="sx-labelbtn"
              aria-label={`Cart, ${cartCount} items`}
              onClick={goTo('/cart')}
            >
              <Ico name="bag" size={18} />
              <span className="sx-labelbtn__text">Cart</span>
              <span className="sx-labelbtn__badge">{cartCount}</span>
            </button>

            {/* Account Popover */}
            <div className="sx-acct" ref={acctRef}>
              <button
                type="button"
                className={`sx-labelbtn ${active === 'account' ? 'is-on' : ''}`}
                aria-haspopup="menu"
                aria-expanded={acctOpen}
                aria-label="Account menu"
                onClick={() => setAcctOpen((o) => !o)}
              >
                <Ico name="user" size={18} />
                <span className="sx-labelbtn__text">{displayName}</span>
                <Ico
                  name="down"
                  size={14}
                  className={`sx-acct__chev ${acctOpen ? 'is-open' : ''}`}
                />
              </button>

              {acctOpen && (
                <div className="sx-acct__pop">
                  <div className="sx-acct__card" role="menu">
                    <div className="sx-acct__hello">
                      <span className="sx-acct__avatar">{initials}</span>
                      <div>
                        <span>Hello,</span>
                        <strong>
                          {user?.first || userName || 'User'} {user?.last || ''}
                        </strong>
                      </div>
                    </div>

                    <button
                      type="button"
                      role="menuitem"
                      className="sx-acct__item"
                      onClick={goTo('/profile')}
                    >
                      <Ico name="user" size={18} /> My account
                    </button>

                    <button
                      type="button"
                      role="menuitem"
                      className="sx-acct__item"
                      onClick={() => {
                        setAcctOpen(false);
                        window.location.href = '/help';
                      }}
                    >
                      <Ico name="help" size={18} /> Help &amp; FAQ
                    </button>

                    <button
                      type="button"
                      role="menuitem"
                      className="sx-acct__item sx-acct__item--danger"
                      onClick={() => {
                        setAcctOpen(false);
                        if (onLogout) {
                          onLogout();
                        } else {
                          ctxLogout?.();
                          window.location.href = '/login';
                        }
                      }}
                    >
                      <Ico name="logout" size={18} /> Logout
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Dropdown Menu when hamburger clicked */}
        {open && (
          <nav className="sx-menu" aria-label="Main menu">
            <div className="sx-wrap sx-menu__inner">
              <button type="button" className="sx-menu__link" onClick={goTo('/home')}>
                Home
              </button>
              <button type="button" className="sx-menu__link" onClick={goTo('/products')}>
                Watches &amp; Timepieces
              </button>
              <button type="button" className="sx-menu__link" onClick={goTo('/profile?tab=wishlist')}>
                Saved Wishlist ({wishCount})
              </button>
              <button type="button" className="sx-menu__link" onClick={goTo('/cart')}>
                Shopping Cart ({cartCount})
              </button>
              <button
                type="button"
                className="sx-menu__link is-active"
                onClick={goTo('/profile')}
              >
                My Account
              </button>
            </div>
          </nav>
        )}
      </header>

      {open && <div className="sx-scrim" onClick={() => setOpen(false)} />}
    </>
  );
}
