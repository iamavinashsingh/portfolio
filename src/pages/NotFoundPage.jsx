import { useTransitionContext } from "../context/hooks";
import Button from "../components/common/Button";
import Icon from "../components/ui/Icon";

const NotFoundPage = () => {
  const { navigateWithTransition } = useTransitionContext();

  return (
    <section className="min-h-[82vh] px-6 md:px-10 pt-32 pb-20 flex flex-col justify-center border-b border-white/20">
      <p className="text-xs font-mono uppercase tracking-widest text-white/50 mb-4">
        Error 404
      </p>
      <h1 className="font-display text-6xl sm:text-8xl md:text-9xl font-bold uppercase tracking-tighter leading-[0.86] text-[var(--color-heading)]">
        Page Not Found
      </h1>
      <p className="mt-6 text-sm sm:text-base text-white/70 max-w-md">
        The route you are looking for does not exist or has been moved.
      </p>
      <div className="mt-10">
        <Button
          label="Return Home"
          onClick={() => navigateWithTransition("/")}
          variant="filled"
          icon={<Icon name="ri-arrow-left-line" className="text-sm" />}
        />
      </div>
    </section>
  );
};

export default NotFoundPage;
