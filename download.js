// The release page and the commands work without JavaScript. Only add shortcuts
// for commands that the release tool actually published.
(() => {
  const terminal = document.querySelector('.terminal');
  if (!terminal.querySelector('pre')) return;

  const mac = document.querySelector('.downloads a[href="#install-mac"]');
  const reveal = () => { terminal.open = true; };
  const openTarget = () => {
    const target = document.getElementById(location.hash.slice(1));
    if (target && terminal.contains(target)) {
      reveal();
      target.scrollIntoView();
    }
  };
  terminal.open = false;
  openTarget();
  window.addEventListener('hashchange', openTarget);
  mac?.addEventListener('click', reveal);

  function addCopyButton(after, command, system) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'btn copy-command';
    button.textContent = 'Copy command';
    button.setAttribute('aria-label', 'Copy command for ' + system);
    const notice = document.createElement('span');
    notice.className = 'copy-notice';
    notice.setAttribute('role', 'status');
    after.after(button, notice);
    button.addEventListener('click', async () => {
      notice.textContent = '';
      try {
        await navigator.clipboard.writeText(command.textContent);
        notice.textContent = 'Command copied. Review it before running it.';
      } catch {
        reveal();
        command.focus();
        window.getSelection().selectAllChildren(command);
        const note = command.previousElementSibling.querySelector('.copy-notice');
        note.textContent = 'Command selected. Use your device’s Copy action.';
      }
    });
  }

  for (const block of terminal.querySelectorAll('.code')) {
    const heading = block.querySelector('.code-head');
    const command = block.querySelector('pre');
    const system = heading.textContent;
    const label = document.createElement('strong');
    label.textContent = system;
    heading.replaceChildren(label);
    addCopyButton(label, command, system);
    if (mac && block.id === 'install-mac') addCopyButton(mac, command, system);
  }
})();
