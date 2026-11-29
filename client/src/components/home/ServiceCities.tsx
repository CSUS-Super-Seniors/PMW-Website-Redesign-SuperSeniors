import { fetchServiceCities } from '../../api/serviceCities';
import { usePublicContent } from '../../api/usePublicContent';
import { business } from '../../config/site';
import { Button, ErrorBanner } from '../ui';

export default function ServiceCities() {
  const { state, retry, retryTarget } = usePublicContent(fetchServiceCities);
  let content;

  if (state.status === 'loading') {
    content = (
      <p role="status" className="type-body-lg text-neutral-600">
        Loading the cities we serve…
      </p>
    );
  } else if (state.status === 'error') {
    content = (
      <ErrorBanner message="We could not load the cities we serve right now.">
        <div className="mt-3 flex flex-wrap items-center gap-4">
          <Button variant="outline" onClick={retry}>
            Try cities again
          </Button>
          <a
            href={business.phoneHref}
            className="type-button rounded-sm underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-dark-brown"
          >
            Call {business.phoneDisplay}
          </a>
        </div>
      </ErrorBanner>
    );
  } else if (state.data.length === 0) {
    content = (
      <p className="type-body-lg text-neutral-800">
        Please call us to check whether we serve your city.
      </p>
    );
  } else {
    const cityNames = new Intl.ListFormat('en', { style: 'long', type: 'conjunction' }).format(
      state.data.map(({ name }) => name),
    );
    content = (
      <p className="type-body-lg text-neutral-800">
        We come to your home in {cityNames}. Not sure if we serve your street? Check the list of
        cities, or give us a call.
      </p>
    );
  }
  return (
    <div
      ref={retryTarget}
      role="group"
      aria-label="Service cities content"
      tabIndex={-1}
      className="rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-dark-brown"
    >
      {content}
    </div>
  );
}
