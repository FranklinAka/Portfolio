  // Fonction pour gérer la navigation active (version instantanée)
  document.addEventListener('DOMContentLoaded', function() {
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('section');
    const mobileBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');
    const menuIcon = mobileBtn ? mobileBtn.querySelector('.icon-menu') : null;
    const closeIcon = mobileBtn ? mobileBtn.querySelector('.icon-close') : null;
    const header = document.querySelector('.site-header');
    let currentActive = 'accueil'; // Section active par défaut
    let isScrolling = false; // Flag pour éviter les mises à jour pendant le scroll
    let mobileOpen = false;
    let lastScrollY = window.scrollY;
    let headerHidden = false;
      
      // Fonction pour mettre à jour le lien actif (instantanément)
      function setActiveLink(sectionId) {
        if (sectionId === currentActive) return; // Ne rien faire si c'est déjà actif
        
        // Retirer la classe active de tous les liens instantanément
        navLinks.forEach(link => {
          link.classList.remove('nav-active');
        });
        
        // Ajouter la classe active au lien correspondant instantanément
        const activeLink = document.querySelector(`.nav-link[data-section="${sectionId}"]`);
        if (activeLink) {
          activeLink.classList.add('nav-active');
          currentActive = sectionId;
      }
    }

    // Toggle menu mobile
    function toggleMobileMenu(forceState) {
      mobileOpen = typeof forceState === 'boolean' ? forceState : !mobileOpen;
      if (mobileMenu) {
        mobileMenu.classList.toggle('hidden', !mobileOpen);
      }
      if (mobileBtn) {
        mobileBtn.setAttribute('aria-expanded', mobileOpen ? 'true' : 'false');
      }
      if (menuIcon && closeIcon) {
        menuIcon.classList.toggle('hidden', mobileOpen);
        closeIcon.classList.toggle('hidden', !mobileOpen);
      }
    }
      
      // Fonction pour détecter la section visible avec seuil plus élevé
      function updateActiveSection() {
        if (isScrolling) return; // Éviter les mises à jour pendant le scroll
        
        let currentSection = '';
        let maxVisibility = 0;
        
        sections.forEach(section => {
          const rect = section.getBoundingClientRect();
          const windowHeight = window.innerHeight;
          
          // Calculer la proportion de la section visible
          const visibleHeight = Math.min(rect.bottom, windowHeight) - Math.max(rect.top, 0);
          const visibility = visibleHeight / section.offsetHeight;
          
          // Si la section est plus visible que la précédente et qu'au moins 60% est visible
          if (visibility > maxVisibility && visibility > 0.6) {
            maxVisibility = visibility;
            currentSection = section.id;
          }
        });
        
        // Si une section est détectée comme visible, mettre à jour le lien actif
        if (currentSection && currentSection !== currentActive) {
          setActiveLink(currentSection);
        }
      }
      
      // Gérer le clic sur les liens de navigation
      navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
          e.preventDefault();
          const targetId = this.getAttribute('data-section');
          
          // Mettre à jour le lien actif IMMÉDIATEMENT
          setActiveLink(targetId);
          
          // Désactiver temporairement la détection pendant le scroll
          isScrolling = true;
          
          const targetSection = document.getElementById(targetId);
          if (targetSection) {
            // Scroll vers la section cible
            targetSection.scrollIntoView({ behavior: 'smooth' });
            
            // Réactiver la détection après un délai
            setTimeout(() => {
              isScrolling = false;
            }, 500); // Délai correspondant à la durée du scroll smooth
            
            // Mettre à jour l'URL (optionnel)
            history.pushState(null, null, `#${targetId}`);
          }

          // Fermer le menu mobile après sélection
          if (mobileOpen) {
            toggleMobileMenu(false);
          }
        });
      });

      // Bouton menu mobile
      if (mobileBtn && mobileMenu) {
        mobileBtn.addEventListener('click', () => {
          toggleMobileMenu();
        });
      }
      
      // Mettre à jour la section active lors du défilement (avec debounce)
      let scrollTimeout;
      window.addEventListener('scroll', function() {
        clearTimeout(scrollTimeout);
      scrollTimeout = setTimeout(() => {
        updateActiveSection();
      }, 50); // Debounce de 50ms pour éviter des mises à jour trop fréquentes

      // Hide/show header on scroll direction
      if (header) {
        const currentY = window.scrollY;
        const scrollingDown = currentY > lastScrollY;
        if (scrollingDown && currentY > 80 && !headerHidden) {
          header.classList.add('header-hidden');
          headerHidden = true;
        } else if (!scrollingDown && headerHidden) {
          header.classList.remove('header-hidden');
          headerHidden = false;
        }
        lastScrollY = currentY;
      }
    });
      
      // Vérifier la section active au chargement de la page
      window.addEventListener('load', function() {
        // Vérifier si une section est spécifiée dans l'URL
        const hash = window.location.hash.substring(1);
        if (hash && document.getElementById(hash)) {
          setActiveLink(hash);
        } else {
          // Sinon, activer la première section (accueil)
          setActiveLink('accueil');
        }
        updateActiveSection();
      });
      
      // Gérer les boutons de navigation du navigateur
      window.addEventListener('popstate', function() {
        const hash = window.location.hash.substring(1);
        if (hash && document.getElementById(hash)) {
          setActiveLink(hash);
        }
      });
    });
